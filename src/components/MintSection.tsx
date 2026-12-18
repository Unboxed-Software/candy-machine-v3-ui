import React, { FC, useMemo, useEffect, useCallback, useState } from "react"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { Metaplex, walletAdapterIdentity } from "@metaplex-foundation/js"
import {
  CandyMachineState,
  NFT,
  getCandyMachineState,
  getNftPrice,
  mint,
} from "@/utils/candy-machine"
import { PublicKey } from "@solana/web3.js"

export const MintSection: FC = () => {
  const { connection } = useConnection()
  const metaplex = useMemo(() => new Metaplex(connection), [connection])
  const { connect, connected, publicKey, wallet } = useWallet()
  const [candyMachine, setCandyMachine] = useState<CandyMachineState>()
  const [nft, setNft] = useState<NFT>()
  const [isUserMinting, setIsUserMinting] = useState(false)
  const [error, setError] = useState("")

  const refreshCandyMachineState = useCallback(async () => {
    if (!publicKey) {
      return
    }

    if (!process.env.NEXT_PUBLIC_CANDY_MACHINE_ID) {
      setError("No candy machine ID!")
      return
    }

    const candyMachine = await getCandyMachineState(
      metaplex,
      new PublicKey(process.env.NEXT_PUBLIC_CANDY_MACHINE_ID)
    )
    setCandyMachine(candyMachine)
  }, [connection])

  const getMintButtonContent = () => {
    if (!candyMachine) {
      return "Loading..."
    }

    if (isUserMinting) {
      return "Minting in progress.."
    } else if (candyMachine.itemsRemaining === 0) {
      return "Sold out"
    } else {
      return "Mint"
    }
  }

  const mintButtonClicked = async () => {
    setIsUserMinting(true)
    setError("")

    metaplex.use(walletAdapterIdentity(wallet!.adapter))
    try {
      const nft = await mint(metaplex, candyMachine!)

      if (nft) {
        setNft(nft)
      } else {
        setError("Minting unsuccessful!")
      }
    } catch (e) {
      setError("Minting unsuccessful!")
    }

    setIsUserMinting(false)
    refreshCandyMachineState()
  }

  useEffect(() => {
    refreshCandyMachineState()
  }, [connection, refreshCandyMachineState])

  useEffect(() => {
    ;(function loop() {
      setTimeout(() => {
        refreshCandyMachineState()
        loop()
      }, 20000)
    })()
  }, [refreshCandyMachineState])

  return (
    <div className="max-w-4xl px-4 mx-auto rounded-md sm:px-6 lg:px-8 bg-slate-500">
      {/* We've used 3xl here, but feel free to try other max-widths based on your needs */}
      <div className="flex flex-col items-center max-w-3xl gap-6 p-6 mx-auto">
        <p className="text-lg font-medium text-red-800"> {error && error}</p>
        <div className="grid grid-flow-col grid-rows-2 gap-4 justify-items-center">
          <p className="text-lg font-medium">Remaining</p>
          <p>
            {candyMachine?.itemsRemaining ?? 0} / {candyMachine?.itemsAvailable}
          </p>
          <p className="text-lg font-medium">Price</p>
          <p>{`${
            candyMachine ? getNftPrice(candyMachine) + " SOL" : "Loading.."
          }`}</p>
        </div>
        <button
          className="p-2 text-white rounded-md w-52 bg-slate-900"
          onClick={mintButtonClicked}
        >
          {getMintButtonContent()}
        </button>
      </div>
    </div>
  )
}
