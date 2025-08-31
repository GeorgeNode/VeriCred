"use client";

import Link from "next/link";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { 
  AcademicCapIcon, 
  ShieldCheckIcon, 
  DocumentCheckIcon,
  UserPlusIcon,
  MagnifyingGlassIcon,
  GlobeAltIcon
} from "@heroicons/react/24/outline";
import { Logo } from "~~/components/Logo";
import { Address } from "~~/components/scaffold-eth";

const Home: NextPage = () => {
  const { address: connectedAddress } = useAccount();

  return (
    <section className="flex items-center flex-col flex-grow pt-10">
      <div className="px-5 flex flex-col gap-2 items-center max-w-4xl">
        <h1 className="text-center">
          <span className="block text-base mb-2 text-slate-400">Welcome to</span>
          <span className="flex items-center justify-center gap-4 text-5xl font-bold text-gradient bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            🎓 VeriCred
          </span>
        </h1>
        <p className="text-xl text-center text-slate-300 mb-4">
          Tamper-Proof Credential Verification on Lisk
        </p>
        <p className="text-center text-base text-slate-400 max-w-2xl">
          Empowering emerging markets with blockchain-based credential verification. 
          Issue, verify, and manage educational certificates, professional licenses, and achievements securely.
        </p>
        
        {connectedAddress && (
          <div className="flex btn btn-md bg-base-100 w-fit justify-center my-4 items-center space-x-2">
            <p className="my-2 font-medium">Connected:</p>
            <Address address={connectedAddress} />
          </div>
        )}

        <div className="flex flex-wrap gap-4 justify-center mt-6">
          <div className="badge badge-primary">🌍 Built for Global Impact</div>
          <div className="badge badge-secondary">🔗 Lisk Layer-2</div>
          <div className="badge badge-accent">🛡️ Soulbound NFTs</div>
        </div>
      </div>

      <div className="flex-grow bg-base-300 w-full mt-16 px-8 py-12">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Platform Features</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Issue Credentials */}
            <div className="flex flex-col bg-base-100 px-8 py-10 text-center items-center rounded-3xl hover:shadow-lg transition-shadow">
              <div className="bg-blue-500 p-4 rounded-full mb-4">
                <AcademicCapIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Issue Credentials</h3>
              <p className="text-slate-400 mb-4">
                Educational institutions and employers can issue tamper-proof digital credentials
              </p>
              <Link href="/issue" passHref className="btn btn-primary btn-sm">
                Issue Credential
              </Link>
            </div>

            {/* Verify Credentials */}
            <div className="flex flex-col bg-base-100 px-8 py-10 text-center items-center rounded-3xl hover:shadow-lg transition-shadow">
              <div className="bg-green-500 p-4 rounded-full mb-4">
                <ShieldCheckIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Verify Credentials</h3>
              <p className="text-slate-400 mb-4">
                Instantly verify the authenticity of any credential using blockchain technology
              </p>
              <Link href="/verify" passHref className="btn btn-success btn-sm">
                Verify Now
              </Link>
            </div>

            {/* Manage Issuers */}
            <div className="flex flex-col bg-base-100 px-8 py-10 text-center items-center rounded-3xl hover:shadow-lg transition-shadow">
              <div className="bg-purple-500 p-4 rounded-full mb-4">
                <UserPlusIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Issuer Registry</h3>
              <p className="text-slate-400 mb-4">
                Authorized institutions can register to become credential issuers
              </p>
              <Link href="/issuers" passHref className="btn btn-secondary btn-sm">
                View Issuers
              </Link>
            </div>

            {/* View Credentials */}
            <div className="flex flex-col bg-base-100 px-8 py-10 text-center items-center rounded-3xl hover:shadow-lg transition-shadow">
              <div className="bg-orange-500 p-4 rounded-full mb-4">
                <DocumentCheckIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">My Credentials</h3>
              <p className="text-slate-400 mb-4">
                View and manage all credentials issued to your wallet address
              </p>
              <Link href="/credentials" passHref className="btn btn-warning btn-sm">
                My Credentials
              </Link>
            </div>

            {/* Block Explorer */}
            <div className="flex flex-col bg-base-100 px-8 py-10 text-center items-center rounded-3xl hover:shadow-lg transition-shadow">
              <div className="bg-indigo-500 p-4 rounded-full mb-4">
                <MagnifyingGlassIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Explore Chain</h3>
              <p className="text-slate-400 mb-4">
                Browse all credential transactions and contract interactions
              </p>
              <Link href="/blockexplorer" passHref className="btn btn-info btn-sm">
                Block Explorer
              </Link>
            </div>

            {/* Global Impact */}
            <div className="flex flex-col bg-base-100 px-8 py-10 text-center items-center rounded-3xl hover:shadow-lg transition-shadow">
              <div className="bg-teal-500 p-4 rounded-full mb-4">
                <GlobeAltIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Global Reach</h3>
              <p className="text-slate-400 mb-4">
                Supporting emerging markets with affordable, accessible credential verification
              </p>
              <Link href="/about" passHref className="btn btn-accent btn-sm">
                Learn More
              </Link>
            </div>
          </div>

          {/* Statistics Section */}
          <div className="mt-16 bg-base-200 rounded-3xl p-8">
            <h3 className="text-2xl font-bold text-center mb-8">Platform Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-primary">🎓</div>
                <div className="text-sm text-slate-400">Educational Credentials</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-secondary">🏢</div>
                <div className="text-sm text-slate-400">Registered Issuers</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-accent">✓</div>
                <div className="text-sm text-slate-400">Verifications Made</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-success">🌍</div>
                <div className="text-sm text-slate-400">Countries Served</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Home;
