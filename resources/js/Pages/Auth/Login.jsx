import { Head, useForm } from '@inertiajs/react';

export default function Login({ status }) {
  const { data, setData, post, processing, errors, reset } = useForm({
    email: '',
    password: '',
    remember: true,
  });

  const submit = (e) => {
    e.preventDefault();
    post(route('login'), { onFinish: () => reset('password') });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#EBF3FF]">
      <Head title="Masuk" />
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-[#1D6DE5] mb-1">ForCash</h1>
        <p className="text-center text-gray-500 text-sm mb-6">Point of Sale System</p>
        {status && <p className="text-green-600 text-sm text-center mb-4 bg-green-50 p-2 rounded">{status}</p>}
        {(errors.email || errors.password) && (
          <p className="text-red-600 text-sm text-center mb-4 bg-red-50 p-2 rounded">
            {errors.email || errors.password || 'Email atau password salah'}
          </p>
        )}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1D6DE5]"
              value={data.email}
              onChange={(e) => setData('email', e.target.value)}
              required
              placeholder="admin@forcash.id"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1D6DE5]"
              value={data.password}
              onChange={(e) => setData('password', e.target.value)}
              required
              placeholder="password"
            />
          </div>
          <button
            type="submit"
            disabled={processing}
            className="w-full bg-[#1D6DE5] hover:bg-[#1557BB] text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {processing ? 'Memuat...' : 'Masuk'}
          </button>
        </form>
        <div className="mt-4 text-xs text-gray-400 text-center">
          <p>Default Admin: admin@forcash.id / admin123</p>
          <p>Default Kasir: kasir@forcash.id / kasir123</p>
        </div>
      </div>
    </div>
  );
}
