import BlogDetailPage from "./blog-detail";

type Params = Promise<{ id: string }>;

export default async function BlogDetailRoute(props: { params: Params }) {
  const params = await props.params;

  return <BlogDetailPage id={parseInt(params.id, 10)} />;
}
