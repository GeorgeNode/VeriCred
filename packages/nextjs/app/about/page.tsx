"use client";

import type { NextPage } from "next";
import Link from "next/link";
import { 
  GlobeAltIcon, 
  ShieldCheckIcon, 
  AcademicCapIcon,
  CurrencyDollarIcon,
  UsersIcon,
  CodeBracketIcon,
  ChartBarIcon,
  SparklesIcon
} from "@heroicons/react/24/outline";

const AboutPage: NextPage = () => {
  return (
    <div className="flex items-center flex-col flex-grow pt-10">
      <div className="px-5 w-full max-w-6xl">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            VeriCred
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto">
            Empowering emerging markets with blockchain-based credential verification. 
            Building trust in education and professional achievements through tamper-proof digital certificates.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <div className="badge badge-primary badge-lg">🌍 Global Impact</div>
            <div className="badge badge-secondary badge-lg">🔗 Lisk Layer-2</div>
            <div className="badge badge-accent badge-lg">🛡️ Tamper-Proof</div>
            <div className="badge badge-success badge-lg">💰 Low Cost</div>
          </div>
        </div>

        {/* Problem & Solution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <div className="bg-red-900/20 p-8 rounded-3xl border border-red-500/20">
            <h2 className="text-2xl font-bold mb-6 text-red-400">The Problem</h2>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="text-red-500 text-xl">⚠️</span>
                <span>Fraudulent credentials cost organizations billions annually</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-500 text-xl">🌍</span>
                <span>Limited access to credential verification in emerging markets</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-500 text-xl">⏱️</span>
                <span>Manual verification processes are slow and expensive</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-500 text-xl">🔒</span>
                <span>Centralized systems are vulnerable to data breaches</span>
              </li>
            </ul>
          </div>

          <div className="bg-green-900/20 p-8 rounded-3xl border border-green-500/20">
            <h2 className="text-2xl font-bold mb-6 text-green-400">Our Solution</h2>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="text-green-500 text-xl">🛡️</span>
                <span>Blockchain-based tamper-proof credential storage</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-500 text-xl">⚡</span>
                <span>Instant verification without third-party involvement</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-500 text-xl">💰</span>
                <span>Low-cost verification accessible to everyone</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-500 text-xl">🌐</span>
                <span>Global accessibility through decentralized infrastructure</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Key Features */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-base-100 p-8 rounded-3xl text-center">
              <div className="bg-blue-500 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <ShieldCheckIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Tamper-Proof</h3>
              <p className="text-slate-400">
                Credentials stored on blockchain cannot be altered, forged, or deleted
              </p>
            </div>

            <div className="bg-base-100 p-8 rounded-3xl text-center">
              <div className="bg-green-500 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <SparklesIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Instant Verification</h3>
              <p className="text-slate-400">
                Verify any credential in seconds without contacting the issuing institution
              </p>
            </div>

            <div className="bg-base-100 p-8 rounded-3xl text-center">
              <div className="bg-purple-500 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <CurrencyDollarIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Cost Effective</h3>
              <p className="text-slate-400">
                Lisk Layer-2 enables low transaction costs, making verification affordable globally
              </p>
            </div>

            <div className="bg-base-100 p-8 rounded-3xl text-center">
              <div className="bg-orange-500 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <GlobeAltIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Global Access</h3>
              <p className="text-slate-400">
                Access from anywhere in the world with just an internet connection
              </p>
            </div>

            <div className="bg-base-100 p-8 rounded-3xl text-center">
              <div className="bg-teal-500 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <AcademicCapIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Soulbound NFTs</h3>
              <p className="text-slate-400">
                Non-transferable tokens ensure credentials remain with the rightful owner
              </p>
            </div>

            <div className="bg-base-100 p-8 rounded-3xl text-center">
              <div className="bg-indigo-500 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <UsersIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Issuer Registry</h3>
              <p className="text-slate-400">
                Verified institutions can issue credentials with full transparency
              </p>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Built With</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-base-100 p-6 rounded-3xl text-center">
              <div className="text-4xl mb-3">🔗</div>
              <h3 className="font-bold mb-2">Lisk</h3>
              <p className="text-sm text-slate-400">Layer-2 blockchain for low-cost transactions</p>
            </div>

            <div className="bg-base-100 p-6 rounded-3xl text-center">
              <div className="text-4xl mb-3">🛡️</div>
              <h3 className="font-bold mb-2">Solidity</h3>
              <p className="text-sm text-slate-400">Smart contracts with OpenZeppelin security</p>
            </div>

            <div className="bg-base-100 p-6 rounded-3xl text-center">
              <div className="text-4xl mb-3">⚛️</div>
              <h3 className="font-bold mb-2">Next.js</h3>
              <p className="text-sm text-slate-400">Modern React framework for the frontend</p>
            </div>

            <div className="bg-base-100 p-6 rounded-3xl text-center">
              <div className="text-4xl mb-3">🔨</div>
              <h3 className="font-bold mb-2">Hardhat</h3>
              <p className="text-sm text-slate-400">Development and deployment tools</p>
            </div>
          </div>
        </div>

        {/* Use Cases */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Use Cases</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/30 p-8 rounded-3xl">
              <h3 className="text-2xl font-bold mb-4">🎓 Educational Institutions</h3>
              <ul className="space-y-2 text-slate-300">
                <li>• Issue tamper-proof diplomas and certificates</li>
                <li>• Reduce administrative burden of verification requests</li>
                <li>• Enable students to instantly prove their qualifications</li>
                <li>• Combat credential fraud and forgery</li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-green-900/30 to-green-800/30 p-8 rounded-3xl">
              <h3 className="text-2xl font-bold mb-4">🏢 Employers & Organizations</h3>
              <ul className="space-y-2 text-slate-300">
                <li>• Instantly verify candidate qualifications</li>
                <li>• Reduce hiring risks and costs</li>
                <li>• Issue professional certifications and training records</li>
                <li>• Create transparent professional development paths</li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/30 p-8 rounded-3xl">
              <h3 className="text-2xl font-bold mb-4">🌍 Developing Nations</h3>
              <ul className="space-y-2 text-slate-300">
                <li>• Access to global credential verification systems</li>
                <li>• Enable cross-border education and employment</li>
                <li>• Reduce barriers to international opportunities</li>
                <li>• Build trust in local educational institutions</li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-orange-900/30 to-orange-800/30 p-8 rounded-3xl">
              <h3 className="text-2xl font-bold mb-4">🏛️ Government Agencies</h3>
              <ul className="space-y-2 text-slate-300">
                <li>• Issue professional licenses and permits</li>
                <li>• Enable transparent public sector recruitment</li>
                <li>• Reduce bureaucracy and processing times</li>
                <li>• Create auditable credential systems</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Impact */}
        <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 p-12 rounded-3xl mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Global Impact</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-400 mb-2">2.6B</div>
              <div className="text-slate-300">People in emerging markets who could benefit</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-400 mb-2">$16B</div>
              <div className="text-slate-300">Annual cost of credential fraud globally</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-400 mb-2">72%</div>
              <div className="text-slate-300">Reduction in verification time and costs</div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-base-100 p-12 rounded-3xl">
          <h2 className="text-3xl font-bold mb-6">Get Started Today</h2>
          <p className="text-xl text-slate-400 mb-8 max-w-3xl mx-auto">
            Join the future of credential verification. Issue your first tamper-proof credential 
            or verify existing ones instantly on the blockchain.
          </p>
          
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/issue" className="btn btn-primary btn-lg">
              Issue Credentials
            </Link>
            <Link href="/verify" className="btn btn-secondary btn-lg">
              Verify Credentials
            </Link>
            <Link href="/credentials" className="btn btn-outline btn-lg">
              View My Credentials
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
