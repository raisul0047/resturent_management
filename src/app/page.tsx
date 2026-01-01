import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      <div className="container mx-auto px-4 py-16">
        {/* Logo and Header */}
        <div className="text-center mb-16">
          <div className="inline-block mb-6">
            <div className="w-28 h-28 bg-gradient-to-br from-orange-500 to-amber-600 rounded-full flex items-center justify-center mx-auto shadow-2xl animate-pulse">
              <span className="text-white text-4xl font-bold">A&A</span>
            </div>
          </div>
          <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 bg-clip-text text-transparent mb-4">
            Adda and Aroma
          </h1>
          <p className="text-2xl text-gray-700 mb-2 font-medium">
            Where Food Meets Conversation
          </p>
          <p className="text-lg text-amber-700">
            Choose your login type to continue
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Customer Login Card */}
          <Link href="/customer/login">
            <div className="bg-white rounded-3xl shadow-2xl p-10 hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer border-2 border-amber-200 hover:border-amber-400">
              <div className="flex flex-col items-center">
                <div className="w-28 h-28 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center mb-6 shadow-xl">
                  <svg
                    className="w-14 h-14 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <h2 className="text-4xl font-bold text-gray-800 mb-4">
                  Guest Entry
                </h2>
                <p className="text-gray-600 text-center mb-6 text-lg leading-relaxed">
                  Browse our delicious menu, place orders, and enjoy your dining experience
                </p>
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-8 py-4 rounded-xl border border-amber-200">
                  <p className="text-amber-700 font-semibold text-lg">
                    🍽️ No password required
                  </p>
                </div>
              </div>
            </div>
          </Link>

          {/* Admin Login Card */}
          <Link href="/admin/login">
            <div className="bg-white rounded-3xl shadow-2xl p-10 hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer border-2 border-rose-200 hover:border-rose-400">
              <div className="flex flex-col items-center">
                <div className="w-28 h-28 bg-gradient-to-br from-rose-400 to-red-500 rounded-full flex items-center justify-center mb-6 shadow-xl">
                  <svg
                    className="w-14 h-14 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </div>
                <h2 className="text-4xl font-bold text-gray-800 mb-4">
                  Admin Portal
                </h2>
                <p className="text-gray-600 text-center mb-6 text-lg leading-relaxed">
                  Manage orders, menu items, and enhance customer experience
                </p>
                <div className="bg-gradient-to-r from-rose-50 to-red-50 px-8 py-4 rounded-xl border border-rose-200">
                  <p className="text-rose-700 font-semibold text-lg">
                    🔐 Secure login required
                  </p>
                </div>
              </div>
            </div>
          </Link>
        </div>

        <div className="mt-20 text-center">
          <p className="text-gray-600">
            © 2026 <span className="font-semibold text-amber-700">Adda and Aroma</span>. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
