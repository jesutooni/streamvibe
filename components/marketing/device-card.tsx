import { DeviceIcon } from "@/components/icons";
import type { Device } from "@/config/devices";

export function DeviceCard({ icon, title, description }: Device) {
  return (
    <div className="device-glow h-full rounded-panel border border-black-15 p-6 xl:p-10 2xl:p-[50px]">
      <div className="flex items-center gap-2.5 xl:gap-3 2xl:gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-control border border-black-12 bg-black-08 text-red-45 xl:size-14 xl:rounded-poster 2xl:size-[72px]">
          <DeviceIcon name={icon} className="size-6 xl:size-[30px] 2xl:size-10" />
        </span>
        <h3 className="text-card font-semibold">{title}</h3>
      </div>
      <p className="mt-5 text-body text-grey-60 xl:mt-6 2xl:mt-[30px]">{description}</p>
    </div>
  );
}
