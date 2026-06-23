<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $startOfDay = Carbon::today();
        $startOfWeek = Carbon::today()->startOfWeek(Carbon::SUNDAY);
        $startOfMonth = Carbon::today()->startOfMonth();

        $today = Transaction::where('status', 'success')->where('created_at', '>=', $startOfDay);
        $week = Transaction::where('status', 'success')->where('created_at', '>=', $startOfWeek);
        $month = Transaction::where('status', 'success')->where('created_at', '>=', $startOfMonth);

        $lowStock = Product::with('category')->whereColumn('stock', '<=', 'min_stock')->get();

        // Daily sales for the week
        $dailyRaw = Transaction::where('status', 'success')
            ->where('created_at', '>=', $startOfWeek)
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('SUM(total) as total'), DB::raw('COUNT(*) as count'))
            ->groupBy('date')
            ->get()
            ->keyBy('date');

        $daily = [];
        for ($i = 0; $i < 7; $i++) {
            $d = $startOfWeek->copy()->addDays($i);
            $dateStr = $d->format('Y-m-d');
            $found = $dailyRaw->get($dateStr);
            $daily[] = [
                'date' => $dateStr,
                'total' => (float) ($found->total ?? 0),
                'count' => (int) ($found->count ?? 0),
            ];
        }

        // Top products this week
        $topItems = TransactionItem::join('transactions', 'transaction_items.transaction_id', '=', 'transactions.id')
            ->where('transactions.status', 'success')
            ->where('transactions.created_at', '>=', $startOfWeek)
            ->select(
                'transaction_items.product_id',
                'transaction_items.product_name',
                DB::raw('SUM(transaction_items.quantity) as quantity'),
                DB::raw('SUM(transaction_items.subtotal) as revenue'),
                DB::raw('COUNT(DISTINCT transaction_items.transaction_id) as transactions')
            )
            ->groupBy('transaction_items.product_id', 'transaction_items.product_name')
            ->orderByDesc('revenue')
            ->limit(5)
            ->get();

        return response()->json([
            'today' => ['total' => (float) $today->sum('total'), 'count' => $today->count()],
            'week' => ['total' => (float) $week->sum('total'), 'count' => $week->count()],
            'month' => ['total' => (float) $month->sum('total'), 'count' => $month->count()],
            'pendingCount' => Transaction::where('status', 'pending')->count(),
            'successCount' => Transaction::where('status', 'success')->count(),
            'lowStock' => $lowStock,
            'daily' => $daily,
            'topProducts' => $topItems->map(fn($i) => [
                'product_name' => $i->product_name,
                'quantity' => (int) $i->quantity,
                'revenue' => (float) $i->revenue,
                'transactions' => (int) $i->transactions,
            ]),
        ]);
    }
}
