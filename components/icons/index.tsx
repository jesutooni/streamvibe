import type { SVGProps } from "react";
import type { DeviceIconName } from "@/config/devices";

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 4.2c0-1.2 1.3-1.9 2.3-1.3l12.9 7.8c1 .6 1 2 0 2.6L7.3 21.1c-1 .6-2.3-.1-2.3-1.3V4.2Z" />
    </Icon>
  );
}

/** Three lines, the lower two shorter and right aligned, as in the mobile design. */
export function MenuIcon(props: IconProps) {
  return (
    <Icon fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" {...props}>
      <path d="M3 6.5h18M8 12h13M12 17.5h9" />
    </Icon>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <Icon fillRule="evenodd" {...props}>
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm.9 4.5v5h4.350v1.800H11.100V6.500h1.800Z" />
    </Icon>
  );
}

/** A thumb rather than the design's eye: the number is votes, not views. */
export function VotesIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.500 10.500h3.250a.750.750 0 0 1 .750.750v8.500a.750.750 0 0 1-.750.750H2.500V10.500ZM8 10.700l3.600-7.250c.250-.500.750-.800 1.300-.750 1.400.150 2.350 1.450 2.100 2.850L14.400 9h4.850a2.250 2.250 0 0 1 2.200 2.750l-1.600 6.900a2.400 2.400 0 0 1-2.350 1.850H10a2 2 0 0 1-2-2v-7.800Z" />
    </Icon>
  );
}

export function SeasonsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 3h10v1.500H7V3ZM5 6h14v1.500H5V6ZM4.500 9h15A1.500 1.500 0 0 1 21 10.500v8.500a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8.500A1.500 1.500 0 0 1 4.500 9Z" />
    </Icon>
  );
}

const devicePaths: Record<DeviceIconName, string> = {
  phone:
    "M8.5 1.5h7A2.5 2.5 0 0 1 18 4v16a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 20V4a2.5 2.5 0 0 1 2.5-2.5Zm1.75 1.75v1.25h3.5V3.25h-3.5ZM10.5 19v1.25h3V19h-3Z",
  tablet:
    "M6 1.5h12A2.5 2.5 0 0 1 20.5 4v16a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 20V4A2.5 2.5 0 0 1 6 1.5ZM10 19v1.25h4V19h-4Z",
  tv: "M2.5 4h19c.55 0 1 .45 1 1v11.5c0 .55-.45 1-1 1h-19c-.55 0-1-.45-1-1V5c0-.55.45-1 1-1Zm7.75 3.75v6l5-3-5-3ZM5 19h14v1.5H5V19Z",
  laptop:
    "M5 4h14a1.5 1.5 0 0 1 1.5 1.5V15h-17V5.5A1.5 1.5 0 0 1 5 4ZM1.5 16.5h7.25l.75 1h5l.75-1h7.25V18a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2v-1.5Z",
  console:
    "M7.5 5h9c2.2 0 3.7 1.3 4.3 3.4l1.6 6.2c.6 2.4-.7 4.4-2.7 4.4-1.2 0-2-.6-2.8-1.7L15.5 15h-7l-1.4 2.3C6.300 18.400 5.500 19 4.300 19c-2 0-3.300-2-2.700-4.400l1.600-6.200C3.800 6.300 5.300 5 7.500 5Zm-.25 2.75v1.5h-1.500v1.500h1.500v1.500h1.500v-1.500h1.500v-1.500h-1.500v-1.500h-1.500Zm7.250 3a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200Zm2.500-3a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200Z",
  vr: "M9 3h6v2.500h-1.750V8H18a3 3 0 0 1 3 3v.500h1.500v4H21v.500a3 3 0 0 1-3 3h-2.200c-.900 0-1.700-.400-2.300-1.100l-.700-.900a1.050 1.050 0 0 0-1.600 0l-.700.900A3 3 0 0 1 8.200 19H6a3 3 0 0 1-3-3v-.500H1.500v-4H3V11a3 3 0 0 1 3-3h4.750V5.500H9V3Z",
};

export function DeviceIcon({ name, ...props }: IconProps & { name: DeviceIconName }) {
  return (
    <Icon fillRule="evenodd" clipRule="evenodd" {...props}>
      <path d={devicePaths[name]} />
    </Icon>
  );
}

const socialPaths = {
  facebook:
    "M24 12.07C24 5.4 18.63 0 12 0S0 5.400 0 12.070C0 18.100 4.390 23.090 10.130 24v-8.440H7.080v-3.490h3.050V9.410c0-3.020 1.790-4.690 4.530-4.690 1.310 0 2.680.240 2.680.240v2.970h-1.510c-1.490 0-1.950.930-1.950 1.880v2.260h3.320l-.530 3.490h-2.790V24C19.610 23.090 24 18.100 24 12.070Z",
  twitter:
    "M23.950 4.570a10 10 0 0 1-2.820.770 4.960 4.960 0 0 0 2.160-2.720c-.950.550-2 .960-3.130 1.180a4.920 4.920 0 0 0-8.380 4.480C7.690 8.090 4.070 6.130 1.640 3.160a4.920 4.920 0 0 0 1.520 6.570 4.900 4.900 0 0 1-2.230-.610v.060a4.920 4.920 0 0 0 3.950 4.830 5 5 0 0 1-2.210.080 4.940 4.940 0 0 0 4.600 3.420A9.870 9.870 0 0 1 0 19.540a13.940 13.940 0 0 0 7.550 2.210c9.050 0 14-7.500 14-13.980 0-.210 0-.420-.020-.630a9.940 9.940 0 0 0 2.460-2.550l-.040-.020Z",
  linkedin:
    "M20.450 20.450h-3.550v-5.570c0-1.330-.030-3.040-1.850-3.040-1.850 0-2.140 1.450-2.140 2.940v5.670H9.350V9h3.410v1.560h.050c.480-.900 1.640-1.850 3.370-1.850 3.600 0 4.270 2.370 4.270 5.460v6.280ZM5.340 7.430a2.060 2.060 0 1 1 0-4.130 2.060 2.060 0 0 1 0 4.130Zm1.780 13.020H3.560V9h3.560v11.450ZM22.220 0H1.770C.790 0 0 .770 0 1.730v20.540C0 23.230.790 24 1.770 24h20.450c.980 0 1.780-.770 1.780-1.730V1.730C24 .770 23.200 0 22.220 0Z",
};

export function SocialIcon({ name, ...props }: IconProps & { name: keyof typeof socialPaths }) {
  return (
    <Icon {...props}>
      <path d={socialPaths[name]} />
    </Icon>
  );
}
