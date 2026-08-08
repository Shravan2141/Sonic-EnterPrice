import { NextResponse } from 'next/server';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    if (!id) {
      return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    }

    // TODO: Update in Supabase + Firestore dual-write
    // const supabase = getSupabaseAdmin();
    // await supabase.from('products').update(body).eq('id', id);
    // await updateFirestoreProduct(id, body);

    return NextResponse.json({ success: true, product: { id, ...body } });
  } catch (error) {
    console.error('[ADMIN PATCH PRODUCT]', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    }

    // TODO: Delete from Supabase + Firestore dual-write
    // const supabase = getSupabaseAdmin();
    // await supabase.from('products').delete().eq('id', id);
    // await deleteFirestoreProduct(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[ADMIN DELETE PRODUCT]', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
