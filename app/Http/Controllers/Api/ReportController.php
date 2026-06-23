<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $query = Transaction::with(['user:id,name', 'items'])
            ->where('status', 'success')
            ->orderBy('created_at', 'desc');
        if ($request->from) $query->where('created_at', '>=', $request->from.' 00:00:00');
        if ($request->to) $query->where('created_at', '<=', $request->to.' 23:59:59');

        $transactions = $query->get();

        $summary = [
            'totalRevenue' => $transactions->sum(fn($t) => (float) $t->total),
            'totalTransactions' => $transactions->count(),
            'totalItems' => $transactions->sum(fn($t) => $t->items->sum('quantity')),
            'cashRevenue' => $transactions->where('payment_method', 'cash')->sum(fn($t) => (float) $t->total),
            'qrisRevenue' => $transactions->where('payment_method', 'qris')->sum(fn($t) => (float) $t->total),
        ];

        $productMap = [];
        foreach ($transactions as $t) {
            foreach ($t->items as $item) {
                $key = $item->product_id ? 'id-'.$item->product_id : 'name-'.$item->product_name;
                if (!isset($productMap[$key])) {
                    $productMap[$key] = [
                        'product_id' => $item->product_id,
                        'product_name' => $item->product_name,
                        'quantity' => 0,
                        'revenue' => 0,
                        'transactions' => 0,
                    ];
                }
                $productMap[$key]['quantity'] += $item->quantity;
                $productMap[$key]['revenue'] += (float) $item->subtotal;
                $productMap[$key]['transactions'] += 1;
            }
        }
        $productRevenue = collect(array_values($productMap))->sortByDesc('revenue')->values();

        return response()->json([
            'transactions' => $transactions,
            'summary' => $summary,
            'productRevenue' => $productRevenue,
        ]);
    }
}
