import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const DUMMY_UUID = '00000000-0000-0000-0000-000000000000';

/**
 * GET /api/database
 * Exports a full database backup as JSON
 */
export async function GET() {
  try {
    const [
      settingsRes,
      unitsRes,
      usersRes,
      productsRes,
      customersRes,
      suppliersRes,
      ordersRes,
      orderItemsRes,
      paymentsRes,
      brokenRes,
      expensesRes,
    ] = await Promise.all([
      supabaseAdmin.from('system_settings').select('*'),
      supabaseAdmin.from('container_units').select('*'),
      supabaseAdmin.from('users').select('*'),
      supabaseAdmin.from('products').select('*'),
      supabaseAdmin.from('customers').select('*'),
      supabaseAdmin.from('suppliers').select('*'),
      supabaseAdmin.from('orders').select('*'),
      supabaseAdmin.from('order_items').select('*'),
      supabaseAdmin.from('customer_payments').select('*'),
      supabaseAdmin.from('broken_products').select('*'),
      supabaseAdmin.from('operational_expenses').select('*'),
    ]);

    const backupPayload = {
      system: 'SRP Water ERP',
      version: '1.0',
      exportedAt: new Date().toISOString(),
      counts: {
        system_settings: settingsRes.data?.length || 0,
        container_units: unitsRes.data?.length || 0,
        users: usersRes.data?.length || 0,
        products: productsRes.data?.length || 0,
        customers: customersRes.data?.length || 0,
        suppliers: suppliersRes.data?.length || 0,
        orders: ordersRes.data?.length || 0,
        order_items: orderItemsRes.data?.length || 0,
        customer_payments: paymentsRes.data?.length || 0,
        broken_products: brokenRes.data?.length || 0,
        operational_expenses: expensesRes.data?.length || 0,
      },
      data: {
        system_settings: settingsRes.data || [],
        container_units: unitsRes.data || [],
        users: usersRes.data || [],
        products: productsRes.data || [],
        customers: customersRes.data || [],
        suppliers: suppliersRes.data || [],
        orders: ordersRes.data || [],
        order_items: orderItemsRes.data || [],
        customer_payments: paymentsRes.data || [],
        broken_products: brokenRes.data || [],
        operational_expenses: expensesRes.data || [],
      },
    };

    return NextResponse.json(backupPayload, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="srp_erp_backup_${new Date().toISOString().slice(0, 10)}.json"`,
      },
    });
  } catch (error: any) {
    console.error('Database backup error:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to export database backup' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/database
 * Handles Restore and Reset operations
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, backupData } = body;

    // 1. ACTION: RESET ALL DATA
    // Rule: Delete all data EXCEPT Admin accounts and Product units (Container units)
    if (action === 'reset') {
      console.log('Initiating database reset (excluding Admin accounts and Product units)...');

      // Delete in reverse foreign key order
      // 1. order_items
      const { error: errOrderItems } = await supabaseAdmin
        .from('order_items')
        .delete()
        .neq('id', DUMMY_UUID);
      if (errOrderItems) console.warn('Reset order_items warning:', errOrderItems.message);

      // 2. customer_payments
      const { error: errPayments } = await supabaseAdmin
        .from('customer_payments')
        .delete()
        .neq('id', DUMMY_UUID);
      if (errPayments) console.warn('Reset customer_payments warning:', errPayments.message);

      // 3. orders
      const { error: errOrders } = await supabaseAdmin
        .from('orders')
        .delete()
        .neq('id', DUMMY_UUID);
      if (errOrders) console.warn('Reset orders warning:', errOrders.message);

      // 4. broken_products
      const { error: errBroken } = await supabaseAdmin
        .from('broken_products')
        .delete()
        .neq('id', DUMMY_UUID);
      if (errBroken) console.warn('Reset broken_products warning:', errBroken.message);

      // 5. operational_expenses
      const { error: errExpenses } = await supabaseAdmin
        .from('operational_expenses')
        .delete()
        .neq('id', DUMMY_UUID);
      if (errExpenses) console.warn('Reset operational_expenses warning:', errExpenses.message);

      // 6. suppliers
      const { error: errSuppliers } = await supabaseAdmin
        .from('suppliers')
        .delete()
        .neq('id', DUMMY_UUID);
      if (errSuppliers) console.warn('Reset suppliers warning:', errSuppliers.message);

      // 7. customers
      const { error: errCustomers } = await supabaseAdmin
        .from('customers')
        .delete()
        .neq('id', DUMMY_UUID);
      if (errCustomers) console.warn('Reset customers warning:', errCustomers.message);

      // 8. products
      const { error: errProducts } = await supabaseAdmin
        .from('products')
        .delete()
        .neq('id', DUMMY_UUID);
      if (errProducts) console.warn('Reset products warning:', errProducts.message);

      // 9. users: Delete non-admin users only (STRICTLY PRESERVE ADMIN)
      const { error: errUsers } = await supabaseAdmin
        .from('users')
        .delete()
        .neq('role', 'admin');
      if (errUsers) console.warn('Reset non-admin users warning:', errUsers.message);

      // Ensure at least one active admin exists
      const { data: adminUsers } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('role', 'admin');

      if (!adminUsers || adminUsers.length === 0) {
        await supabaseAdmin.from('users').insert({
          username: 'admin',
          full_name: 'អ្នកគ្រប់គ្រងទូទៅ (Admin)',
          password_hash: 'pbkdf2_sha256_mock_hash',
          role: 'admin',
          phone: '',
          is_active: true,
        });
      }

      // NOTE: container_units (Product units) and system_settings are strictly KEPT.
      return NextResponse.json({
        success: true,
        message: 'ទិន្នន័យទាំងអស់ត្រូវបានលុបដោយជោគជ័យ! (គណនី Admin និងឯកតាផលិតផល Container Units ត្រូវបានរក្សាទុក)',
      });
    }

    // 2. ACTION: RESTORE DATABASE
    if (action === 'restore') {
      if (!backupData || !backupData.data) {
        return NextResponse.json(
          { success: false, error: 'ឯកសារ Backup មិនត្រឹមត្រូវ (Invalid backup file structure)' },
          { status: 400 }
        );
      }

      const { data } = backupData;
      console.log('Initiating database restore from backup file...');

      // Step A: Wipe existing data in reverse foreign key order
      await supabaseAdmin.from('order_items').delete().neq('id', DUMMY_UUID);
      await supabaseAdmin.from('customer_payments').delete().neq('id', DUMMY_UUID);
      await supabaseAdmin.from('orders').delete().neq('id', DUMMY_UUID);
      await supabaseAdmin.from('broken_products').delete().neq('id', DUMMY_UUID);
      await supabaseAdmin.from('operational_expenses').delete().neq('id', DUMMY_UUID);
      await supabaseAdmin.from('suppliers').delete().neq('id', DUMMY_UUID);
      await supabaseAdmin.from('customers').delete().neq('id', DUMMY_UUID);
      await supabaseAdmin.from('products').delete().neq('id', DUMMY_UUID);
      await supabaseAdmin.from('users').delete().neq('id', DUMMY_UUID);
      await supabaseAdmin.from('container_units').delete().neq('id', DUMMY_UUID);
      await supabaseAdmin.from('system_settings').delete().neq('id', DUMMY_UUID);

      // Step B: Insert records in forward dependency order
      // 1. system_settings
      if (Array.isArray(data.system_settings) && data.system_settings.length > 0) {
        await supabaseAdmin.from('system_settings').insert(data.system_settings);
      }

      // 2. container_units
      if (Array.isArray(data.container_units) && data.container_units.length > 0) {
        await supabaseAdmin.from('container_units').insert(data.container_units);
      }

      // 3. users
      if (Array.isArray(data.users) && data.users.length > 0) {
        await supabaseAdmin.from('users').insert(data.users);
      }

      // 4. products
      if (Array.isArray(data.products) && data.products.length > 0) {
        await supabaseAdmin.from('products').insert(data.products);
      }

      // 5. customers
      if (Array.isArray(data.customers) && data.customers.length > 0) {
        await supabaseAdmin.from('customers').insert(data.customers);
      }

      // 6. suppliers
      if (Array.isArray(data.suppliers) && data.suppliers.length > 0) {
        await supabaseAdmin.from('suppliers').insert(data.suppliers);
      }

      // 7. orders
      if (Array.isArray(data.orders) && data.orders.length > 0) {
        await supabaseAdmin.from('orders').insert(data.orders);
      }

      // 8. order_items
      if (Array.isArray(data.order_items) && data.order_items.length > 0) {
        await supabaseAdmin.from('order_items').insert(data.order_items);
      }

      // 9. customer_payments
      if (Array.isArray(data.customer_payments) && data.customer_payments.length > 0) {
        await supabaseAdmin.from('customer_payments').insert(data.customer_payments);
      }

      // 10. broken_products
      if (Array.isArray(data.broken_products) && data.broken_products.length > 0) {
        await supabaseAdmin.from('broken_products').insert(data.broken_products);
      }

      // 11. operational_expenses
      if (Array.isArray(data.operational_expenses) && data.operational_expenses.length > 0) {
        await supabaseAdmin.from('operational_expenses').insert(data.operational_expenses);
      }

      return NextResponse.json({
        success: true,
        message: 'ទិន្នន័យត្រូវបានស្តារឡើងវិញពីឯកសារ Backup ដោយជោគជ័យ!',
      });
    }

    return NextResponse.json(
      { success: false, error: 'សកម្មភាពមិនត្រឹមត្រូវ (Invalid action)' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Database management error:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Database operation failed' },
      { status: 500 }
    );
  }
}
