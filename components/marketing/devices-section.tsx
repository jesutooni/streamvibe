import { SectionHeader } from "@/components/ui/section-header";
import { devices } from "@/config/devices";
import { DeviceCard } from "./device-card";

export function DevicesSection() {
  return (
    <section id="devices" aria-labelledby="devices-title">
      <SectionHeader
        id="devices-title"
        title="We provide you a streaming experience across various devices."
        description={
          <>
            With StreamVibe, you can enjoy your favorite movies and TV shows anytime, anywhere.
            <span className="max-md:hidden">
              {" "}
              Our platform is designed to be compatible with a wide range of devices, ensuring that
              you never miss a moment of entertainment.
            </span>
          </>
        }
        className="mb-(--heading-gap)"
      />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 2xl:gap-[30px]">
        {devices.map((device) => (
          <DeviceCard key={device.title} {...device} />
        ))}
      </div>
    </section>
  );
}
