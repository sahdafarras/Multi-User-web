import { getSession } from "next-auth/react";
import ProductForm from "../../../../components/admin/productform";

export default function CreateProduct() {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ProductForm />
      </div>
    </div>
  );
}

export async function getServerSideProps(context) {
  const session = await getSession(context);

  if (!session) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }

  if (session.user.role !== "admin") {
    return {
      redirect: {
        destination: "/dashboard/user",
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}