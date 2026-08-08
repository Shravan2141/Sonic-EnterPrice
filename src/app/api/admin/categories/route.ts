import { NextResponse } from 'next/server';
import { getAllCategories, upsertCategory, deleteCategory } from '@/lib/db/firestore';
import { Category } from '@/types';

export async function GET() {
  try {
    const categories = await getAllCategories();
    return NextResponse.json({ success: true, categories });
  } catch (error) {
    console.error('[GET /api/admin/categories]', error);
    return NextResponse.json({ error: 'Failed to retrieve categories.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body: Category = await req.json();

    if (!body.name || !body.slug) {
      return NextResponse.json({ error: 'name and slug are required.' }, { status: 400 });
    }

    if (!body.id) body.id = body.slug;

    const category = await upsertCategory(body);
    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error('[POST /api/admin/categories]', error);
    return NextResponse.json({ error: 'Failed to upsert category.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

    await deleteCategory(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/admin/categories]', error);
    return NextResponse.json({ error: 'Failed to delete category.' }, { status: 500 });
  }
}
