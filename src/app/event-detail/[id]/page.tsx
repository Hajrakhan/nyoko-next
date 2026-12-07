import EventDetailPage from "./event-detail";

type Params = Promise<{ id: string }>;

export default async function EventDetailRoute(props: { params: Params }) {
  const params = await props.params;

  return <EventDetailPage id={parseInt(params.id, 10)} />;
}
