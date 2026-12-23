import { GenreCard } from "@/components/media/genre-card";
import { CarouselSection } from "@/components/ui/carousel-section";
import { SectionHeader } from "@/components/ui/section-header";
import { ErrorState } from "@/components/ui/state-message";
import { getGenresWithPosters } from "@/lib/tmdb/queries";

const title = "Explore our wide variety of categories";
const description =
  "Whether you're looking for a comedy to make you laugh, a drama to make you think, or a documentary to learn something new";

export async function Categories() {
  const genres = await getGenresWithPosters("movie");

  if (!genres.ok) {
    return (
      <>
        <SectionHeader title={title} description={description} className="mb-(--heading-gap)" />
        <ErrorState description="We couldn't load the categories. Try again in a minute." />
      </>
    );
  }

  return (
    <CarouselSection title={title} description={description} slides="genre">
      {genres.data.map((genre) => (
        <GenreCard
          key={genre.id}
          name={genre.name}
          href={`/browse/movie/${genre.id}`}
          posters={genre.posters}
        />
      ))}
    </CarouselSection>
  );
}
