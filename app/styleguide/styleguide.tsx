"use client";

import { Check, Heart, Plus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { FaqList } from "@/components/faq/faq-list";
import { PlayIcon } from "@/components/icons";
import { AbstractMark } from "@/components/marketing/abstract-mark";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { DeviceCard } from "@/components/marketing/device-card";
import { GenreCard } from "@/components/media/genre-card";
import { MediaCard, type MediaCardItem } from "@/components/media/media-card";
import { PosterImage } from "@/components/media/poster-image";
import { PlanCard } from "@/components/plans/plan-card";
import { Button, IconButton } from "@/components/ui/button";
import { CarouselSection } from "@/components/ui/carousel-section";
import { Chip } from "@/components/ui/chip";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";
import { StarRating } from "@/components/ui/star-rating";
import { EmptyState, ErrorState } from "@/components/ui/state-message";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { devices } from "@/config/devices";
import { faqs } from "@/config/faqs";
import { plans, type BillingPeriod } from "@/config/plans";
import { interleavePosters } from "@/lib/tmdb/mappers";
import type { MediaSummary } from "@/lib/tmdb/types";
import { useToastStore } from "@/stores/toast";

const genres = ["Action", "Adventure", "Comedy", "Drama", "Horror", "Mystery", "Romance", "Thriller"];

const swatches: Record<string, string[]> = {
  red: ["45", "50", "55", "60", "80", "90", "95", "99"],
  black: ["06", "08", "10", "12", "15", "20", "25", "30"],
  grey: ["60", "65", "70", "75", "90", "95", "97", "99"],
};

const typeScale = {
  Hero: "text-hero font-bold",
  Page: "text-page font-bold",
  Section: "text-section font-bold",
  Card: "text-card font-semibold",
  Question: "text-question font-medium",
  "Small heading": "text-small-heading font-semibold",
  Body: "text-body text-grey-60",
  Label: "text-label font-medium",
};

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-6 border-b border-black-15 pb-2 text-small-heading font-semibold text-grey-60">{title}</h2>
      {children}
    </section>
  );
}

interface StyleguideProps {
  movies: MediaSummary[];
  shows: MediaSummary[];
}

export function Styleguide(props: StyleguideProps) {
  // List endpoints don't include runtimes or season counts, so these are placeholders.
  const movies: MediaCardItem[] = props.movies.map((movie, index) => ({ ...movie, runtime: 90 + index * 7 }));
  const shows: MediaCardItem[] = props.shows.map((show, index) => ({
    ...show,
    runtime: 45,
    seasonCount: (index % 5) + 1,
  }));
  const posters = interleavePosters(movies, shows);
  const genrePosters = (index: number) => posters.slice(index * 4, index * 4 + 4);

  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(true);
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  const showToast = useToastStore((state) => state.show);

  return (
    <div className="container-page space-y-(--section-gap) pt-[calc(var(--nav-height)+40px)]">
      <h1 className="text-page font-bold">Styleguide</h1>

      <Block title="Colours">
        <div className="space-y-4">
          {Object.entries(swatches).map(([name, steps]) => (
            <ul key={name} className="grid grid-cols-4 gap-3 md:grid-cols-8">
              {steps.map((step) => (
                <li key={step} className="text-xs text-grey-60">
                  <div
                    className="mb-1 h-14 rounded-control border border-black-15"
                    style={{ background: `var(--color-${name}-${step})` }}
                  />
                  {name}-{step}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </Block>

      <Block title="Type">
        <div className="space-y-3">
          {Object.entries(typeScale).map(([name, className]) => (
            <p key={name} className={className}>
              {name}: The best streaming experience
            </p>
          ))}
        </div>
      </Block>

      <Block title="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Button size="hero">
            <PlayIcon />
            Play Now
          </Button>
          <Button>Ask a Question</Button>
          <Button variant="secondary">Start Free Trial</Button>
          <Button disabled>Disabled</Button>
          <IconButton label="In my list" pressed={saved} onClick={() => setSaved(!saved)}>
            {saved ? <Check /> : <Plus />}
          </IconButton>
          <IconButton label="Like" pressed={liked} onClick={() => setLiked(!liked)}>
            <Heart className={liked ? "fill-current" : undefined} />
          </IconButton>
        </div>
      </Block>

      <Block title="Chips, stars, tabs">
        <div className="flex flex-wrap items-center gap-4">
          <Chip>1h 30min</Chip>
          <StarRating value={5} />
          <StarRating value={3.5} />
          <StarRating value={0} />
          <Tabs defaultValue="movies">
            <TabsList aria-label="Example">
              <TabsTrigger value="movies">Movies</TabsTrigger>
              <TabsTrigger value="shows">Shows</TabsTrigger>
            </TabsList>
            <TabsContent value="movies" className="sr-only">Movies panel</TabsContent>
            <TabsContent value="shows" className="sr-only">Shows panel</TabsContent>
          </Tabs>
        </div>
      </Block>

      <Block title="Dialog and toast">
        <div className="flex flex-wrap gap-4">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary">Open dialog</Button>
            </DialogTrigger>
            <DialogContent title="Standard Plan" description="Demo only. You won't be charged.">
              <div className="mt-6 flex gap-3">
                <DialogClose asChild>
                  <Button>Confirm</Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
          <Button
            variant="secondary"
            onClick={() => showToast({ title: "Added to My List", description: "Saved in this browser." })}
          >
            Show toast
          </Button>
        </div>
      </Block>

      <Block title="Loading, empty and error states">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="space-y-3 rounded-panel border border-black-15 p-5">
            <Skeleton className="h-32" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
          <EmptyState title="Your list is empty" description="Add a title and it will show up here." />
          <ErrorState onRetry={() => showToast({ title: "Retrying" })} />
        </div>
      </Block>

      <Block title="Abstract mark and poster fallback">
        <div className="flex flex-wrap items-center gap-8">
          <div className="relative isolate w-fit overflow-hidden">
            <div className="absolute inset-0 -z-10 grid grid-cols-3 gap-2">
              {posters.slice(0, 6).map((path) => (
                <PosterImage key={path} path={path} alt="" sizes="160px" className="aspect-2/3" />
              ))}
            </div>
            <AbstractMark />
          </div>
          <PosterImage path={null} alt="Poster not available" sizes="120px" className="aspect-2/3 w-[120px]" />
        </div>
      </Block>

      <CarouselSection
        title="Explore our wide variety of categories"
        description="Whether you're looking for a comedy to make you laugh, a drama to make you think, or a documentary to learn something new"
        slides="genre"
      >
        {genres.map((name, index) => (
          <GenreCard key={name} name={name} href="/browse" posters={genrePosters(index)} />
        ))}
      </CarouselSection>

      <CarouselSection title="Popular Top 10 In Genres" slides="top10">
        {genres.map((name, index) => (
          <GenreCard key={name} name={name} href="/browse" posters={genrePosters(index)} top10 />
        ))}
      </CarouselSection>

      <CarouselSection title="Trending Now" slides="movie">
        {movies.map((item) => (
          <MediaCard key={item.id} item={item} />
        ))}
      </CarouselSection>

      <CarouselSection title="New Releases" slides="movie">
        {movies.map((item) => (
          <MediaCard key={item.id} item={item} meta="release" />
        ))}
      </CarouselSection>

      <CarouselSection title="Trending Shows Now" slides="show">
        {shows.map((item) => (
          <MediaCard key={item.id} item={item} />
        ))}
      </CarouselSection>

      <CarouselSection title="Must-Watch Movies" slides="show">
        {movies.map((item) => (
          <MediaCard key={item.id} item={item} meta="rated" />
        ))}
      </CarouselSection>

      <section>
        <SectionHeader
          title="We provide you a streaming experience across various devices."
          description="With StreamVibe, you can enjoy your favorite movies and TV shows anytime, anywhere."
          className="mb-(--heading-gap)"
        />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 2xl:gap-[30px]">
          {devices.map((device) => (
            <DeviceCard key={device.title} {...device} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          title="Frequently Asked Questions"
          description="Got questions? We've got answers! Check out our FAQ section to find answers to the most common questions about StreamVibe."
          action={<Button className="w-fit">Ask a Question</Button>}
          className="mb-(--heading-gap)"
        />
        <FaqList faqs={faqs} />
      </section>

      <Tabs value={period} onValueChange={(value) => setPeriod(value as BillingPeriod)}>
        <SectionHeader
          title="Choose the plan that's right for you"
          description="Join StreamVibe and select from our flexible subscription options tailored to suit your viewing preferences. Get ready for non-stop entertainment!"
          action={
            <TabsList aria-label="Billing period" className="w-fit">
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="yearly">Yearly</TabsTrigger>
            </TabsList>
          }
          className="mb-(--heading-gap)"
        />
        {(["monthly", "yearly"] as const).map((value) => (
          <TabsContent key={value} value={value} className="grid gap-5 lg:grid-cols-3 2xl:gap-[30px]">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                period={value}
                current={plan.id === "standard" ? "yearly" : undefined}
                onSelect={(selected) => showToast({ title: `${selected.name} selected` })}
              />
            ))}
          </TabsContent>
        ))}
      </Tabs>

      <CtaBanner posters={posters} />
    </div>
  );
}
