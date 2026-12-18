import { MintSection } from "@/components/MintSection"
import { useWallet } from "@solana/wallet-adapter-react"
import dynamic from "next/dynamic"

const WalletMultiButtonDynamic = dynamic(
  async () =>
    (await import("@solana/wallet-adapter-react-ui")).WalletMultiButton,
  { ssr: false }
)

export default function Home() {
  const { connected } = useWallet()

  return (
    <main className="flex flex-col items-center min-h-screen gap-8 p-12">
      <div className="flex flex-row-reverse min-w-full">
        <WalletMultiButtonDynamic className="bg-black" />
      </div>
      <div className="relative flex flex-col gap-8 place-items-center">
        <p className="text-4xl font-bold text-black">CANDY MACHINE UI</p>
        <div className="max-w-5xl font-mono text-sm lg:flex">
          <p className="w-full pt-8 pb-6 border-b border-gray-300 bg-gradient-to-b from-zinc-200 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30">
            Make this your own by editing&nbsp;
            <code className="font-mono font-bold">src/pages/index.tsx</code>
          </p>
        </div>
      </div>
      {connected && <MintSection />}
    </main>
  )
}
