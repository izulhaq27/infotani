export default function PageHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-gutter-xl">
      <h1 className="max-w-[720px] text-[28px] font-medium leading-[34px] tracking-[-0.5px] md:text-[48px] md:leading-[56px] md:tracking-[-1px]">
        {title}
      </h1>
      {description && (
        <p className="mt-gutter-md max-w-[620px] text-body-lg text-light-on-surface-variant">{description}</p>
      )}
    </div>
  );
}
