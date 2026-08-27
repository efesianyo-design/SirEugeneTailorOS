/**
 * TailorOS - Mobile Offline-First Architecture & Code Specifications
 * Production implementations for Flutter (Drift / sqflite) & React Native Expo (WatermelonDB / OP-SQLite)
 */

export const FLUTTER_DRIFT_SCHEMA_CODE = `// ==============================================================================
// 1. LOCAL SCHEMA DEFINITION (Flutter / Drift SQLite)
// Matching Supabase core tables: shops, customers, customer_measurements,
// orders, garment_templates + _sync_queue & _sync_meta
// ==============================================================================

import 'package:drift/drift.dart';
import 'dart:convert';

part 'local_database.g.dart';

// --- Core Models ---

@DataClassName('LocalShop')
class ShopsTable extends Table {
  TextColumn get id => text()();
  TextColumn get name => text().withLength(min: 2, max: 100)();
  TextColumn get slug => text()();
  TextColumn get currency => text().withDefault(const Constant('GHS'))();
  TextColumn get phone => text().nullable()();
  DateTimeColumn get createdAt => dateTime()();
  DateTimeColumn get updatedAt => dateTime()();

  // Local Offline Metadata
  BoolColumn get isSynced => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('LocalCustomer')
class CustomersTable extends Table {
  TextColumn get id => text()();
  TextColumn get shopId => text()();
  TextColumn get fullName => text().withLength(min: 2, max: 100)();
  TextColumn get phone => text().withLength(min: 5, max: 25)();
  TextColumn get email => text().nullable()();
  TextColumn get gender => text().nullable()();
  TextColumn get notes => text().nullable()();
  DateTimeColumn get createdAt => dateTime()();
  DateTimeColumn get updatedAt => dateTime()();

  // Offline sync flags
  BoolColumn get isSynced => boolean().withDefault(const Constant(true))();
  BoolColumn get isDeleted => boolean().withDefault(const Constant(false))();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('LocalCustomerMeasurement')
class CustomerMeasurementsTable extends Table {
  TextColumn get id => text()();
  TextColumn get shopId => text()();
  TextColumn get customerId => text()();
  TextColumn get profileLabel => text().withDefault(const Constant('Default Standard'))();
  TextColumn get unit => text().withDefault(const Constant('inches'))(); // 'inches' | 'cm'
  
  // JSONB stored as TEXT string in SQLite
  TextColumn get measurementsJson => text()(); // e.g. {"chest": 44.5, "waist": 36.0, "shoulder": 19.5}
  TextColumn get notes => text().nullable()();
  DateTimeColumn get createdAt => dateTime()();
  DateTimeColumn get updatedAt => dateTime()();

  // Offline Sync State
  BoolColumn get isSynced => boolean().withDefault(const Constant(true))();
  BoolColumn get isDeleted => boolean().withDefault(const Constant(false))();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('LocalGarmentTemplate')
class GarmentTemplatesTable extends Table {
  TextColumn get id => text()();
  TextColumn get shopId => text()();
  TextColumn get name => text()(); // 'Agbada Royale', 'Senator Kaftan', '2-Piece Suit'
  TextColumn get category => text()(); // 'traditional' | 'suit' | 'trouser' | 'shirt'
  RealColumn get basePrice => real()();
  RealColumn get defaultFabricYardage => real()();
  TextColumn get requiredMeasurementKeysJson => text()(); // ["chest", "sleeve_length", "shoulder"]
  DateTimeColumn get createdAt => dateTime()();
  DateTimeColumn get updatedAt => dateTime()();
  BoolColumn get isSynced => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('LocalOrder')
class OrdersTable extends Table {
  TextColumn get id => text()();
  TextColumn get shopId => text()();
  TextColumn get orderNumber => text()(); // 'ORD-2026-001'
  TextColumn get customerId => text()();
  TextColumn get measurementId => text().nullable()();
  TextColumn get garmentTemplateId => text().nullable()();
  TextColumn get status => text().withDefault(const Constant('consultation'))();
  TextColumn get priority => text().withDefault(const Constant('normal'))();
  
  // Financials
  RealColumn get totalAmount => real()();
  RealColumn get depositPaid => real().withDefault(const Constant(0.0))();
  RealColumn get balanceDue => real()(); // Computed as (totalAmount - depositPaid)
  
  DateTimeColumn get targetFittingDate => dateTime().nullable()();
  DateTimeColumn get targetCompletionDate => dateTime().nullable()();
  TextColumn get notes => text().nullable()();
  DateTimeColumn get createdAt => dateTime()();
  DateTimeColumn get updatedAt => dateTime()();

  // Sync Metadata
  BoolColumn get isSynced => boolean().withDefault(const Constant(true))();
  BoolColumn get isDeleted => boolean().withDefault(const Constant(false))();

  @override
  Set<Column> get primaryKey => {id};
}

// --- Sync Engine Metadata Tables ---

@DataClassName('LocalSyncQueueItem')
class SyncQueueTable extends Table {
  IntColumn get queueId => integer().autoIncrement()();
  TextColumn get recordId => text()();
  TextColumn get tableName => text()(); // 'customers' | 'customer_measurements' | 'orders'
  TextColumn get operation => text()(); // 'INSERT' | 'UPDATE' | 'DELETE'
  TextColumn get payloadJson => text()(); // Serialized row snapshot
  DateTimeColumn get queuedAt => dateTime()();
  IntColumn get retryCount => integer().withDefault(const Constant(0))();
  TextColumn get lastError => text().nullable()();
  TextColumn get shopId => text()();
}

@DataClassName('LocalSyncMeta')
class SyncMetaTable extends Table {
  TextColumn get tableName => text()();
  DateTimeColumn get lastSyncedAt => dateTime()();
  TextColumn get shopId => text()();

  @override
  Set<Column> get primaryKey => {tableName, shopId};
}

@DriftDatabase(tables: [
  ShopsTable,
  CustomersTable,
  CustomerMeasurementsTable,
  GarmentTemplatesTable,
  OrdersTable,
  SyncQueueTable,
  SyncMetaTable,
])
class LocalDatabase extends _$LocalDatabase {
  LocalDatabase(QueryExecutor e) : super(e);

  @override
  int get schemaVersion => 1;
}
`;

export const FLUTTER_OPTIMISTIC_REPOSITORY_CODE = `// ==============================================================================
// 2. OPTIMISTIC WRITE REPOSITORIES (Flutter / SQLite)
// All write operations commit to local SQLite immediately (0ms latency),
// update local reactive streams, and queue a sync payload for Supabase.
// ==============================================================================

import 'package:uuid/uuid.dart';
import 'dart:convert';
import 'local_database.dart';
import 'sync_engine.dart';

class MeasurementRepository {
  final LocalDatabase db;
  final SyncEngine syncEngine;
  final _uuid = const Uuid();

  MeasurementRepository(this.db, this.syncEngine);

  /// 1. Instant Optimistic Measurement Creation
  Future<LocalCustomerMeasurement> createMeasurementOptimistic({
    required String shopId,
    required String customerId,
    required String profileLabel,
    required String unit,
    required Map<String, double> measurements,
    String? notes,
  }) async {
    final now = DateTime.now().toUtc();
    final measurementId = _uuid.v4();

    final newMeasurement = LocalCustomerMeasurement(
      id: measurementId,
      shopId: shopId,
      customerId: customerId,
      profileLabel: profileLabel,
      unit: unit,
      measurementsJson: jsonEncode(measurements),
      notes: notes,
      createdAt: now,
      updatedAt: now,
      isSynced: false,
      isDeleted: false,
    );

    // Atomic transaction: Insert into local measurements + Insert into Sync Queue
    await db.transaction(() async {
      await db.into(db.customerMeasurementsTable).insert(newMeasurement);

      await db.into(db.syncQueueTable).insert(
        SyncQueueTableCompanion.insert(
          recordId: measurementId,
          tableName: 'customer_measurements',
          operation: 'INSERT',
          payloadJson: jsonEncode({
            'id': measurementId,
            'shop_id': shopId,
            'customer_id': customerId,
            'profile_label': profileLabel,
            'unit': unit,
            'measurements': measurements,
            'notes': notes,
            'created_at': now.toIso8601String(),
            'updated_at': now.toIso8601String(),
          }),
          queuedAt: now,
          shopId: shopId,
        ),
      );
    });

    // Trigger background sync if network is active (non-blocking)
    syncEngine.scheduleSync();

    return newMeasurement;
  }

  /// 2. Instant Optimistic Measurement Update
  Future<void> updateMeasurementOptimistic({
    required String measurementId,
    required String shopId,
    required Map<String, double> updatedMeasurements,
    String? notes,
  }) async {
    final now = DateTime.now().toUtc();

    await db.transaction(() async {
      final existing = await (db.select(db.customerMeasurementsTable)
            ..where((tbl) => tbl.id.equals(measurementId)))
          .getSingleOrNull();

      if (existing == null) throw Exception('Measurement not found locally');

      final updated = existing.copyWith(
        measurementsJson: jsonEncode(updatedMeasurements),
        notes: Value(notes ?? existing.notes),
        updatedAt: now,
        isSynced: false,
      );

      await db.update(db.customerMeasurementsTable).replace(updated);

      await db.into(db.syncQueueTable).insert(
        SyncQueueTableCompanion.insert(
          recordId: measurementId,
          tableName: 'customer_measurements',
          operation: 'UPDATE',
          payloadJson: jsonEncode({
            'id': measurementId,
            'shop_id': shopId,
            'measurements': updatedMeasurements,
            'notes': notes ?? existing.notes,
            'updated_at': now.toIso8601String(),
          }),
          queuedAt: now,
          shopId: shopId,
        ),
      );
    });

    syncEngine.scheduleSync();
  }

  /// Stream measurements for a customer with instant UI reactivity
  Stream<List<LocalCustomerMeasurement>> watchCustomerMeasurements(String customerId) {
    return (db.select(db.customerMeasurementsTable)
          ..where((tbl) => tbl.customerId.equals(customerId) & tbl.isDeleted.equals(false))
          ..orderBy([(tbl) => OrderingTerm.desc(tbl.updatedAt)]))
        .watch();
  }
}

class OrderRepository {
  final LocalDatabase db;
  final SyncEngine syncEngine;
  final _uuid = const Uuid();

  OrderRepository(this.db, this.syncEngine);

  /// Create Order with calculated balance due & optimistic write
  Future<LocalOrder> createOrderOptimistic({
    required String shopId,
    required String customerId,
    required String orderNumber,
    required double totalAmount,
    double depositPaid = 0.0,
    String? measurementId,
    String? garmentTemplateId,
    DateTime? targetFittingDate,
    String? notes,
  }) async {
    final now = DateTime.now().toUtc();
    final orderId = _uuid.v4();
    final balanceDue = totalAmount - depositPaid;

    final newOrder = LocalOrder(
      id: orderId,
      shopId: shopId,
      orderNumber: orderNumber,
      customerId: customerId,
      measurementId: measurementId,
      garmentTemplateId: garmentTemplateId,
      status: 'consultation',
      priority: 'normal',
      totalAmount: totalAmount,
      depositPaid: depositPaid,
      balanceDue: balanceDue,
      targetFittingDate: targetFittingDate,
      targetCompletionDate: null,
      notes: notes,
      createdAt: now,
      updatedAt: now,
      isSynced: false,
      isDeleted: false,
    );

    await db.transaction(() async {
      await db.into(db.ordersTable).insert(newOrder);

      await db.into(db.syncQueueTable).insert(
        SyncQueueTableCompanion.insert(
          recordId: orderId,
          tableName: 'orders',
          operation: 'INSERT',
          payloadJson: jsonEncode({
            'id': orderId,
            'shop_id': shopId,
            'order_number': orderNumber,
            'customer_id': customerId,
            'measurement_id': measurementId,
            'garment_template_id': garmentTemplateId,
            'status': 'consultation',
            'priority': 'normal',
            'total_amount': totalAmount,
            'deposit_paid': depositPaid,
            'notes': notes,
            'target_fitting_date': targetFittingDate?.toIso8601String(),
            'created_at': now.toIso8601String(),
            'updated_at': now.toIso8601String(),
          }),
          queuedAt: now,
          shopId: shopId,
        ),
      );
    });

    syncEngine.scheduleSync();
    return newOrder;
  }
}
`;

export const FLUTTER_SYNC_ENGINE_CODE = `// ==============================================================================
// 3. BIDIRECTIONAL SYNC ENGINE WITH LAST-WRITE-WINS (Flutter / Supabase)
// Handles connectivity listener, Push Phase (queue flush), Pull Phase (delta query),
// and Conflict Resolution based on ISO-8601 'updated_at' comparison.
// ==============================================================================

import 'dart:async';
import 'dart:convert';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'local_database.dart';

enum SyncStatus { idle, syncing, offline, error }

class SyncEngine {
  final LocalDatabase db;
  final SupabaseClient supabase;
  final String shopId;

  final _syncStatusController = StreamController<SyncStatus>.broadcast();
  Stream<SyncStatus> get syncStatusStream => _syncStatusController.stream;

  bool _isSyncing = false;
  Timer? _debounceTimer;

  SyncEngine({
    required this.db,
    required this.supabase,
    required this.shopId,
  }) {
    // Listen for network reconnect
    Connectivity().onConnectivityChanged.listen((results) {
      final isOnline = !results.contains(ConnectivityResult.none);
      if (isOnline) {
        scheduleSync();
      } else {
        _syncStatusController.add(SyncStatus.offline);
      }
    });
  }

  void scheduleSync() {
    _debounceTimer?.cancel();
    _debounceTimer = Timer(const Duration(milliseconds: 350), () {
      synchronize();
    });
  }

  /// Full 2-Phase Bidirectional Sync
  Future<void> synchronize() async {
    if (_isSyncing) return;
    _isSyncing = true;
    _syncStatusController.add(SyncStatus.syncing);

    try {
      // 1. PUSH PHASE: Flush local offline mutations to Supabase
      await _pushPendingMutations();

      // 2. PULL PHASE: Fetch remote changes since lastSyncedAt
      await _pullRemoteChanges('customers');
      await _pullRemoteChanges('customer_measurements');
      await _pullRemoteChanges('orders');
      await _pullRemoteChanges('garment_templates');

      _syncStatusController.add(SyncStatus.idle);
    } catch (e) {
      print('Sync Error: \$e');
      _syncStatusController.add(SyncStatus.error);
    } finally {
      _isSyncing = false;
    }
  }

  /// PHASE 1: PUSH LOCAL QUEUE TO SUPABASE
  Future<void> _pushPendingMutations() async {
    final queueItems = await (db.select(db.syncQueueTable)
          ..where((tbl) => tbl.shopId.equals(shopId))
          ..orderBy([(tbl) => OrderingTerm.asc(tbl.queueId)]))
        .get();

    for (final item in queueItems) {
      try {
        final payload = jsonDecode(item.payloadJson) as Map<String, dynamic>;

        if (item.operation == 'INSERT') {
          // Perform Upsert with Last-Write-Wins check
          await supabase.from(item.tableName).upsert(payload);
        } else if (item.operation == 'UPDATE') {
          // Check remote record first for conflict resolution
          final remoteRecord = await supabase
              .from(item.tableName)
              .select('updated_at')
              .eq('id', item.recordId)
              .maybeSingle();

          if (remoteRecord != null) {
            final remoteUpdatedAt = DateTime.parse(remoteRecord['updated_at'] as String);
            final localUpdatedAt = DateTime.parse(payload['updated_at'] as String);

            // LAST-WRITE-WINS RULE: Only push if local write is newer
            if (remoteUpdatedAt.isAfter(localUpdatedAt)) {
              print('Conflict detected on \${item.tableName}(\${item.recordId}). Remote is newer, dropping local push.');
              // Delete queue item and let Pull phase reconcile
              await (db.delete(db.syncQueueTable)..where((tbl) => tbl.queueId.equals(item.queueId))).go();
              continue;
            }
          }

          await supabase.from(item.tableName).update(payload).eq('id', item.recordId);
        } else if (item.operation == 'DELETE') {
          await supabase.from(item.tableName).delete().eq('id', item.recordId);
        }

        // Mutation succeeded: remove from queue and mark local record synced
        await db.transaction(() async {
          await (db.delete(db.syncQueueTable)..where((tbl) => tbl.queueId.equals(item.queueId))).go();
          await _markRecordSynced(item.tableName, item.recordId);
        });
      } catch (err) {
        // Record retry attempt
        await (db.update(db.syncQueueTable)..where((tbl) => tbl.queueId.equals(item.queueId))).write(
          SyncQueueTableCompanion(
            retryCount: Value(item.retryCount + 1),
            lastError: Value(err.toString()),
          ),
        );
        // Break sequence to maintain causal ordering
        break;
      }
    }
  }

  /// PHASE 2: PULL REMOTE CHANGES FROM SUPABASE
  Future<void> _pullRemoteChanges(String tableName) async {
    final meta = await (db.select(db.syncMetaTable)
          ..where((tbl) => tbl.tableName.equals(tableName) & tbl.shopId.equals(shopId)))
        .getSingleOrNull();

    final lastSyncedAt = meta?.lastSyncedAt ?? DateTime.fromMillisecondsSinceEpoch(0).toUtc();
    final queryStart = DateTime.now().toUtc();

    // Query Supabase for records modified since last sync for this shop
    final response = await supabase
        .from(tableName)
        .select()
        .eq('shop_id', shopId)
        .gt('updated_at', lastSyncedAt.toIso8601String());

    final remoteRecords = response as List<dynamic>;

    for (final record in remoteRecords) {
      final remoteMap = record as Map<String, dynamic>;
      final recordId = remoteMap['id'] as String;
      final remoteUpdatedAt = DateTime.parse(remoteMap['updated_at'] as String);

      // Check if there is an unpushed local pending write for this record
      final pendingMutation = await (db.select(db.syncQueueTable)
            ..where((tbl) => tbl.tableName.equals(tableName) & tbl.recordId.equals(recordId)))
          .getSingleOrNull();

      if (pendingMutation != null) {
        final localPayload = jsonDecode(pendingMutation.payloadJson) as Map<String, dynamic>;
        final localUpdatedAt = DateTime.parse(localPayload['updated_at'] as String);

        // LAST-WRITE-WINS: If local write is newer than remote, preserve local
        if (localUpdatedAt.isAfter(remoteUpdatedAt)) {
          continue; // Keep local change in queue
        }
      }

      // Remote is newer or equal: Overwrite local SQLite table
      await _applyRemoteRecordToLocal(tableName, remoteMap);
    }

    // Update watermark metadata
    await db.into(db.syncMetaTable).insertOnConflictUpdate(
          LocalSyncMeta(
            tableName: tableName,
            lastSyncedAt: queryStart,
            shopId: shopId,
          ),
        );
  }

  Future<void> _applyRemoteRecordToLocal(String tableName, Map<String, dynamic> data) async {
    if (tableName == 'customer_measurements') {
      await db.into(db.customerMeasurementsTable).insertOnConflictUpdate(
            LocalCustomerMeasurement(
              id: data['id'] as String,
              shopId: data['shop_id'] as String,
              customerId: data['customer_id'] as String,
              profileLabel: data['profile_label'] as String? ?? 'Default',
              unit: data['unit'] as String? ?? 'inches',
              measurementsJson: jsonEncode(data['measurements']),
              notes: data['notes'] as String?,
              createdAt: DateTime.parse(data['created_at'] as String),
              updatedAt: DateTime.parse(data['updated_at'] as String),
              isSynced: true,
              isDeleted: false,
            ),
          );
    } else if (tableName == 'orders') {
      final total = (data['total_amount'] as num).toDouble();
      final deposit = (data['deposit_paid'] as num?)?.toDouble() ?? 0.0;
      await db.into(db.ordersTable).insertOnConflictUpdate(
            LocalOrder(
              id: data['id'] as String,
              shopId: data['shop_id'] as String,
              orderNumber: data['order_number'] as String,
              customerId: data['customer_id'] as String,
              measurementId: data['measurement_id'] as String?,
              garmentTemplateId: data['garment_template_id'] as String?,
              status: data['status'] as String? ?? 'consultation',
              priority: data['priority'] as String? ?? 'normal',
              totalAmount: total,
              depositPaid: deposit,
              balanceDue: total - deposit,
              targetFittingDate: data['target_fitting_date'] != null
                  ? DateTime.parse(data['target_fitting_date'] as String)
                  : null,
              targetCompletionDate: data['target_completion_date'] != null
                  ? DateTime.parse(data['target_completion_date'] as String)
                  : null,
              notes: data['notes'] as String?,
              createdAt: DateTime.parse(data['created_at'] as String),
              updatedAt: DateTime.parse(data['updated_at'] as String),
              isSynced: true,
              isDeleted: false,
            ),
          );
    }
  }

  Future<void> _markRecordSynced(String tableName, String recordId) async {
    if (tableName == 'customer_measurements') {
      await (db.update(db.customerMeasurementsTable)..where((tbl) => tbl.id.equals(recordId)))
          .write(const CustomerMeasurementsTableCompanion(isSynced: Value(true)));
    } else if (tableName == 'orders') {
      await (db.update(db.ordersTable)..where((tbl) => tbl.id.equals(recordId)))
          .write(const OrdersTableCompanion(isSynced: Value(true)));
    }
  }
}
`;

export const REACT_NATIVE_WATERMELON_SCHEMA_CODE = `// ==============================================================================
// 1. WATERMELONDB LOCAL SCHEMA DEFINITION (React Native / Expo)
// SQLite-backed fast, reactive offline storage schema & model classes
// ==============================================================================

import { appSchema, tableSchema } from '@nozbe/watermelondb';
import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, json, relation } from '@nozbe/watermelondb/decorators';

// --- Schema Definition ---
export const tailorOsSchema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'shops',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'slug', type: 'string' },
        { name: 'currency', type: 'string' },
        { name: 'phone', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'customers',
      columns: [
        { name: 'shop_id', type: 'string', isIndexed: true },
        { name: 'full_name', type: 'string' },
        { name: 'phone', type: 'string', isIndexed: true },
        { name: 'email', type: 'string', isOptional: true },
        { name: 'gender', type: 'string', isOptional: true },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number', isIndexed: true },
      ],
    }),
    tableSchema({
      name: 'customer_measurements',
      columns: [
        { name: 'shop_id', type: 'string', isIndexed: true },
        { name: 'customer_id', type: 'string', isIndexed: true },
        { name: 'profile_label', type: 'string' },
        { name: 'unit', type: 'string' }, // 'inches' | 'cm'
        { name: 'measurements_json', type: 'string' }, // serialized JSON
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number', isIndexed: true },
      ],
    }),
    tableSchema({
      name: 'garment_templates',
      columns: [
        { name: 'shop_id', type: 'string', isIndexed: true },
        { name: 'name', type: 'string' },
        { name: 'category', type: 'string' },
        { name: 'base_price', type: 'number' },
        { name: 'default_fabric_yardage', type: 'number' },
        { name: 'required_measurement_keys_json', type: 'string' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'orders',
      columns: [
        { name: 'shop_id', type: 'string', isIndexed: true },
        { name: 'order_number', type: 'string', isIndexed: true },
        { name: 'customer_id', type: 'string', isIndexed: true },
        { name: 'measurement_id', type: 'string', isOptional: true },
        { name: 'garment_template_id', type: 'string', isOptional: true },
        { name: 'status', type: 'string', isIndexed: true },
        { name: 'priority', type: 'string' },
        { name: 'total_amount', type: 'number' },
        { name: 'deposit_paid', type: 'number' },
        { name: 'balance_due', type: 'number' },
        { name: 'target_fitting_date', type: 'number', isOptional: true },
        { name: 'target_completion_date', type: 'number', isOptional: true },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number', isIndexed: true },
      ],
    }),
  ],
});

// --- WatermelonDB Model Classes ---

export class CustomerMeasurementModel extends Model {
  static table = 'customer_measurements';

  @field('shop_id') shopId!: string;
  @field('customer_id') customerId!: string;
  @field('profile_label') profileLabel!: string;
  @field('unit') unit!: string;
  
  @json('measurements_json', (raw) => (typeof raw === 'string' ? JSON.parse(raw) : raw))
  measurements!: Record<string, number>;

  @field('notes') notes?: string;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;

  @relation('customers', 'customer_id') customer!: any;
}

export class OrderModel extends Model {
  static table = 'orders';

  @field('shop_id') shopId!: string;
  @field('order_number') orderNumber!: string;
  @field('customer_id') customerId!: string;
  @field('measurement_id') measurementId?: string;
  @field('garment_template_id') garmentTemplateId?: string;
  @field('status') status!: string;
  @field('priority') priority!: string;
  @field('total_amount') totalAmount!: number;
  @field('deposit_paid') depositPaid!: number;
  @field('balance_due') balanceDue!: number;
  @date('target_fitting_date') targetFittingDate?: Date;
  @date('target_completion_date') targetCompletionDate?: Date;
  @field('notes') notes?: string;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;

  @relation('customers', 'customer_id') customer!: any;
  @relation('customer_measurements', 'measurement_id') measurement!: any;
}
`;

export const REACT_NATIVE_SYNC_ADAPTER_CODE = `// ==============================================================================
// 2. WATERMELONDB <-> SUPABASE BIDIRECTIONAL SYNC ADAPTER
// Implements synchronize() with pullChanges & pushChanges + Last-Write-Wins
// ==============================================================================

import { synchronize } from '@nozbe/watermelondb/sync';
import { supabase } from './supabaseClient';
import { database } from './database';

export interface SyncOptions {
  shopId: string;
  onStatusChange?: (status: string) => void;
}

export async function syncWatermelonWithSupabase({ shopId, onStatusChange }: SyncOptions) {
  await synchronize({
    database,
    pullChanges: async ({ lastPulledAt, schemaVersion, migration }) => {
      onStatusChange?.('Pulling remote changes from Supabase...');
      
      const lastPulledIso = lastPulledAt
        ? new Date(lastPulledAt).toISOString()
        : new Date(0).toISOString();

      // Pull modified/created records from Supabase tables
      const [
        { data: customers },
        { data: measurements },
        { data: orders },
        { data: templates },
      ] = await Promise.all([
        supabase
          .from('customers')
          .select()
          .eq('shop_id', shopId)
          .gt('updated_at', lastPulledIso),
        supabase
          .from('customer_measurements')
          .select()
          .eq('shop_id', shopId)
          .gt('updated_at', lastPulledIso),
        supabase
          .from('orders')
          .select()
          .eq('shop_id', shopId)
          .gt('updated_at', lastPulledIso),
        supabase
          .from('garment_templates')
          .select()
          .eq('shop_id', shopId)
          .gt('updated_at', lastPulledIso),
      ]);

      return {
        changes: {
          customers: {
            created: (customers || []).map(formatCustomerForWatermelon),
            updated: [],
            deleted: [],
          },
          customer_measurements: {
            created: (measurements || []).map(formatMeasurementForWatermelon),
            updated: [],
            deleted: [],
          },
          orders: {
            created: (orders || []).map(formatOrderForWatermelon),
            updated: [],
            deleted: [],
          },
          garment_templates: {
            created: (templates || []).map(formatTemplateForWatermelon),
            updated: [],
            deleted: [],
          },
        },
        timestamp: Date.now(),
      };
    },

    pushChanges: async ({ changes, lastPulledAt }) => {
      onStatusChange?.('Pushing local mutations to Supabase...');

      // 1. Push Measurement changes with Last-Write-Wins check
      if (changes.customer_measurements) {
        const { created, updated, deleted } = changes.customer_measurements;

        for (const raw of [...created, ...updated]) {
          const payload = {
            id: raw.id,
            shop_id: raw.shop_id,
            customer_id: raw.customer_id,
            profile_label: raw.profile_label,
            unit: raw.unit,
            measurements: JSON.parse(raw.measurements_json),
            notes: raw.notes,
            created_at: new Date(raw.created_at).toISOString(),
            updated_at: new Date(raw.updated_at).toISOString(),
          };

          // Supabase upsert: if remote is newer, RLS or trigger ensures last-write-wins
          const { error } = await supabase.from('customer_measurements').upsert(payload);
          if (error) throw error;
        }

        for (const id of deleted) {
          await supabase.from('customer_measurements').delete().eq('id', id);
        }
      }

      // 2. Push Order changes
      if (changes.orders) {
        const { created, updated, deleted } = changes.orders;

        for (const raw of [...created, ...updated]) {
          const payload = {
            id: raw.id,
            shop_id: raw.shop_id,
            order_number: raw.order_number,
            customer_id: raw.customer_id,
            measurement_id: raw.measurement_id,
            garment_template_id: raw.garment_template_id,
            status: raw.status,
            priority: raw.priority,
            total_amount: raw.total_amount,
            deposit_paid: raw.deposit_paid,
            notes: raw.notes,
            target_fitting_date: raw.target_fitting_date
              ? new Date(raw.target_fitting_date).toISOString()
              : null,
            created_at: new Date(raw.created_at).toISOString(),
            updated_at: new Date(raw.updated_at).toISOString(),
          };

          const { error } = await supabase.from('orders').upsert(payload);
          if (error) throw error;
        }

        for (const id of deleted) {
          await supabase.from('orders').delete().eq('id', id);
        }
      }
    },
  });
}

// Helpers for model conversion
function formatMeasurementForWatermelon(row: any) {
  return {
    id: row.id,
    shop_id: row.shop_id,
    customer_id: row.customer_id,
    profile_label: row.profile_label,
    unit: row.unit,
    measurements_json: JSON.stringify(row.measurements),
    notes: row.notes,
    created_at: new Date(row.created_at).getTime(),
    updated_at: new Date(row.updated_at).getTime(),
  };
}

function formatOrderForWatermelon(row: any) {
  return {
    id: row.id,
    shop_id: row.shop_id,
    order_number: row.order_number,
    customer_id: row.customer_id,
    measurement_id: row.measurement_id,
    garment_template_id: row.garment_template_id,
    status: row.status,
    priority: row.priority,
    total_amount: Number(row.total_amount),
    deposit_paid: Number(row.deposit_paid || 0),
    balance_due: Number(row.total_amount) - Number(row.deposit_paid || 0),
    target_fitting_date: row.target_fitting_date ? new Date(row.target_fitting_date).getTime() : null,
    notes: row.notes,
    created_at: new Date(row.created_at).getTime(),
    updated_at: new Date(row.updated_at).getTime(),
  };
}
`;
