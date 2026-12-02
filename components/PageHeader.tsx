export default function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="bg-blue-700 px-6 py-14 text-white">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-4xl font-bold md:text-5xl">
          {title}
        </h1>

        <p className="mt-4 max-w-3xl text-lg leading-8 text-blue-100">
          {description}
        </p>
      </div>
    </section>
  );
}