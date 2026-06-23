<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = Transaction::with(['user:id,name', 'items'])->orderBy('created_at', 'desc');
        if ($request->status) $query->where('status', $request->status);
        if ($request->from) $query->where('created_at', '>=', $request->from.' 00:00:00');
        if ($request->to) $query->where('created_at', '<=', $request->to.' 23:59:59');
        return response()->json($query->get());
    }

    public function show($id)
    {
        return response()->json(Transaction::with(['user:id,name', 'items'])->findOrFail($id));
    }

    public function store(Request $request)
    {
        $txnNumber = 'TRX-'.now()->format('YmdHis').'-'.strtoupper(substr(uniqid(), -4));

        return DB::transaction(function () use ($request, $txnNumber) {
            $transaction = Transaction::create([
                'transaction_number' => $txnNumber,
                'user_id' => $request->user_id,
                'payment_method' => $request->payment_method,
                'payment_ref' => $request->payment_ref,
                'status' => $request->status ?? 'pending',
                'subtotal' => $request->subtotal,
                'discount' => $request->discount ?? 0,
                'tax' => $request->tax ?? 0,
                'total' => $request->total,
                'cash_received' => $request->cash_received,
                'change_amount' => $request->change_amount,
            ]);

            foreach ($request->items as $item) {
                $transaction->items()->create([
                    'product_id' => $item['product_id'] ?? null,
                    'product_name' => $item['product_name'],
                    'unit_price' => $item['unit_price'],
                    'quantity' => $item['quantity'],
                    'subtotal' => $item['subtotal'],
                ]);

                if ($transaction->status === 'success' && !empty($item['product_id'])) {
                    Product::where('id', $item['product_id'])->decrement('stock', $item['quantity']);
                }
            }

            return response()->json($transaction->load('items'), 201);
        });
    }

    public function updateStatus(Request $request, $id)
    {
        $transaction = Transaction::with('items')->findOrFail($id);
        $oldStatus = $transaction->status;
        $transaction->status = $request->status;
        $transaction->save();

        if ($oldStatus !== 'success' && $transaction->status === 'success') {
            foreach ($transaction->items as $item) {
                if ($item->product_id) {
                    Product::where('id', $item->product_id)->decrement('stock', $item->quantity);
                }
            }
        }

        return response()->json($transaction);
    }
}
