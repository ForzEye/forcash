<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Users
        User::updateOrCreate(
            ['email' => 'admin@forcash.id'],
            ['name' => 'Admin', 'password' => Hash::make('admin123'), 'role' => 'admin']
        );
        User::updateOrCreate(
            ['email' => 'kasir@forcash.id'],
            ['name' => 'Kasir', 'password' => Hash::make('kasir123'), 'role' => 'cashier']
        );

        // Categories
        $makanan = Category::updateOrCreate(['name' => 'Makanan'], ['icon' => 'utensils']);
        $minuman = Category::updateOrCreate(['name' => 'Minuman'], ['icon' => 'coffee']);
        $snack = Category::updateOrCreate(['name' => 'Snack'], ['icon' => 'cookie']);

        // Products
        $products = [
            ['name' => 'Nasi Goreng Spesial', 'sku' => 'NGS001', 'price' => 25000, 'stock' => 50, 'min_stock' => 10, 'category_id' => $makanan->id],
            ['name' => 'Mie Goreng', 'sku' => 'MIG001', 'price' => 20000, 'stock' => 40, 'min_stock' => 10, 'category_id' => $makanan->id],
            ['name' => 'Ayam Geprek', 'sku' => 'AGP001', 'price' => 18000, 'stock' => 30, 'min_stock' => 5, 'category_id' => $makanan->id],
            ['name' => 'Es Teh Manis', 'sku' => 'ETM001', 'price' => 5000, 'stock' => 100, 'min_stock' => 20, 'category_id' => $minuman->id],
            ['name' => 'Es Jeruk', 'sku' => 'EJR001', 'price' => 7000, 'stock' => 80, 'min_stock' => 15, 'category_id' => $minuman->id],
            ['name' => 'Kopi Hitam', 'sku' => 'KPH001', 'price' => 8000, 'stock' => 60, 'min_stock' => 10, 'category_id' => $minuman->id],
            ['name' => 'Keripik Kentang', 'sku' => 'KRP001', 'price' => 12000, 'stock' => 25, 'min_stock' => 5, 'category_id' => $snack->id],
            ['name' => 'Chocolatos', 'sku' => 'CHL001', 'price' => 3000, 'stock' => 150, 'min_stock' => 30, 'category_id' => $snack->id],
        ];
        foreach ($products as $p) {
            Product::updateOrCreate(['sku' => $p['sku']], $p);
        }

        // Default settings
        $defaults = [
            'store_name' => 'ForCash Store',
            'address' => 'Jl. Contoh No. 1, Jakarta',
            'phone' => '0812-3456-7890',
            'footer_text' => 'Terima kasih atas kunjungan Anda!',
            'logo_url' => '',
            'qris_image_url' => '',
            'receipt_width' => '58',
            'receipt_font_size' => '12',
            'show_logo' => '1',
            'auto_print' => '0',
            'show_cashier' => '1',
            'show_barcode' => '0',
        ];
        foreach ($defaults as $k => $v) {
            Setting::updateOrCreate(['key' => $k], ['value' => $v]);
        }
    }
}
