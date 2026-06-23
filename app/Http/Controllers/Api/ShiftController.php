<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Shift;
use Illuminate\Http\Request;

class ShiftController extends Controller
{
    public function index(Request $request)
    {
        $query = Shift::with('user:id,name,email,role')->orderBy('clock_in', 'desc');
        if ($request->user_id) $query->where('user_id', $request->user_id);
        if ($request->from) $query->where('clock_in', '>=', $request->from.' 00:00:00');
        if ($request->to) $query->where('clock_in', '<=', $request->to.' 23:59:59');
        return response()->json($query->get());
    }

    public function current(Request $request)
    {
        $userId = $request->user_id ?: ($request->user()?->id);
        if (!$userId) return response()->json(null);
        $shift = Shift::where('user_id', $userId)->whereNull('clock_out')->orderBy('clock_in', 'desc')->first();
        return response()->json($shift ?: null);
    }

    public function clockIn(Request $request)
    {
        if (!$request->user_id) return response()->json(['error' => 'user_id required'], 400);

        $existing = Shift::where('user_id', $request->user_id)->whereNull('clock_out')->first();
        if ($existing) {
            return response()->json(['error' => 'Anda masih memiliki shift aktif. Silakan clock out terlebih dahulu.'], 400);
        }

        $shift = Shift::create([
            'user_id' => $request->user_id,
            'opening_cash' => $request->opening_cash ?? 0,
            'notes' => $request->notes,
        ]);
        return response()->json($shift, 201);
    }

    public function clockOut(Request $request)
    {
        if (!$request->shift_id) return response()->json(['error' => 'shift_id required'], 400);

        $shift = Shift::findOrFail($request->shift_id);
        $shift->clock_out = now();
        if ($request->has('closing_cash')) $shift->closing_cash = $request->closing_cash;
        if ($request->has('notes')) $shift->notes = $request->notes;
        $shift->save();
        return response()->json($shift);
    }
}
