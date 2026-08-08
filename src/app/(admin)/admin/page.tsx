import { getAllProducts } from '@/lib/db/firestore';
import { getAllFinancialOrders, getAllCoupons } from '@/lib/db/supabase';
import AdminClient from './AdminClient';

export default async function AdminDashboardPage() {
  const products = await getAllProducts();
  const financialOrders = await getAllFinancialOrders();
  const coupons = await getAllCoupons();

  return (
    <AdminClient
      initialProducts={products}
      initialOrders={financialOrders}
      initialCoupons={coupons}
    />
  );
}
