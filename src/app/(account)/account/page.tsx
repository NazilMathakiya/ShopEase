
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Order from "@/models/Order";
import AccountSidebar from "@/components/account/AccountSidebar";
import ProfileClient from "@/components/account/ProfileClient";

export default async function AccountProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login?callbackUrl=%2Faccount");
  }

  await connectToDatabase();

  const user = await User.findById(session.user.id).select(
    "name email phone address city state postalCode country"
  );

  if (!user) {
    redirect("/login");
  }

  // Get the user's most recent order.
  const latestOrder = await Order.findOne({
    user: session.user.id,
  })
    .sort({ createdAt: -1 })
    .select("shippingAddress")
    .lean();

  const shipping = latestOrder?.shippingAddress;

  // Saved profile values always take priority.
  // Missing values are filled from the latest order.
  const profile = {
    name: user.name || shipping?.name || "",
    email: user.email || "",
    phone: user.phone || shipping?.phone || "",
    address: user.address || shipping?.address || "",
    city: user.city || shipping?.city || "",
    state: user.state || shipping?.state || "",
    postalCode: user.postalCode || shipping?.postalCode || "",
    country: user.country || shipping?.country || "India",
  };

  return (
    <main className="min-h-screen w-full bg-gray-50">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 sm:py-8 md:grid-cols-[220px_minmax(0,1fr)] lg:gap-8 lg:px-8">
        <AccountSidebar />

        <section className="min-w-0">
          <ProfileClient initialProfile={profile} />
        </section>
      </div>
    </main>
  );
}
