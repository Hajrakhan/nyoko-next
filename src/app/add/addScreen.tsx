'use client'
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { Button } from "@/lib/components/ui/buttons";
import { useRouter } from "next/navigation";

export default function AddScreen() {
  const router = useRouter();

  const options = (
    title: string,
    body: string,
    buttonText: string,
    onClick: () => void
  ) => (
    <div className="bg-[var(--kCardsColor)] rounded-2xl p-6 w-full max-w-md shadow-lg">
      <h2 className="text-lg font-semibold tracking-wider text-white">
        {title}
      </h2>
      <p className="text-sm text-gray-400 mt-2">{body}</p>
      <Button
        onClick={onClick}
        className="mt-4 w-full h-10 rounded-xl bg-[var(--kBlueColor)] hover:bg-blue-700 text-white font-semibold"
      >
        {buttonText}
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center px-[22px] bg-black">
      <div className="flex flex-col gap-8 items-center w-full">
        {options(
          "Post a Photo on the Map",
          "Upload a photo with a location",
          "Post Photo",
          () => router.push("/add-photo")
        )}
        {options(
          "Book a Photoshoot",
          "Request a professional photographer",
          "Book Now",
          () => router.push("/book")
        )}
        {options(
          "Business? Get in Touch",
          "Contact us for photography services",
          "Contact Us",
          () => router.push("/get-in-touch")
        )}
      </div>
      <BottomBar/>
    </div>
  );
}
