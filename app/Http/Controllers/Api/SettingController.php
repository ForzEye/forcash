<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SettingController extends Controller
{
    public function index()
    {
        return response()->json((object) Setting::getAll());
    }

    public function store(Request $request)
    {
        foreach ($request->all() as $key => $value) {
            Setting::set($key, is_string($value) ? $value : (string) $value);
        }
        return response()->json(['success' => true]);
    }

    public function upload(Request $request)
    {
        $request->validate(['file' => 'required|file|image|max:5120']);
        $path = $request->file('file')->store('uploads', 'public');
        return response()->json(['url' => '/storage/'.$path]);
    }
}
