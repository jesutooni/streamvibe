/** Page indicators. Decorative, so say the position in text nearby. */
export function CarouselDots({ selected, count }: { selected: number; count: number }) {
  return (
    <div className="flex gap-[3px]" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          data-active={index === selected}
          className="h-[3px] w-3.5 rounded-full bg-black-20 transition-all data-[active=true]:w-5 data-[active=true]:bg-red-45 2xl:h-1 2xl:w-4 2xl:data-[active=true]:w-[23px]"
        />
      ))}
    </div>
  );
}
