"use client";

import { useState, useEffect } from "react";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { DocumentCheckIcon, CalendarIcon, UserIcon, ClockIcon } from "@heroicons/react/24/outline";
import { Address } from "~~/components/scaffold-eth";

interface Credential {
  id: string;
  tokenId: bigint;
  issuer: string;
  holder: string;
  credentialType: bigint;
  credentialTypeName: string;
  issuedAt: bigint;
  expiresAt: bigint;
  revoked: boolean;
  metadata: any;
}

const MyCredentials: NextPage = () => {
  const { address: connectedAddress } = useAccount();
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | "active" | "expired" | "revoked">("all");

  // Mock data for demonstration
  useEffect(() => {
    if (connectedAddress) {
      const mockCredentials: Credential[] = [
        {
          id: "1",
          tokenId: 1n,
          issuer: "0x1234567890123456789012345678901234567890",
          holder: connectedAddress,
          credentialType: 1n,
          credentialTypeName: "Bachelor of Science in Computer Science",
          issuedAt: BigInt(Math.floor(Date.now() / 1000) - 31536000), // 1 year ago
          expiresAt: BigInt(Math.floor(Date.now() / 1000) + 31536000), // 1 year from now
          revoked: false,
          metadata: {
            studentName: "John Doe",
            degree: "Bachelor of Science",
            major: "Computer Science",
            gpa: "3.8",
            graduationDate: "2024-05-15",
            institution: "University of Technology"
          }
        },
        {
          id: "2",
          tokenId: 2n,
          issuer: "0x0987654321098765432109876543210987654321",
          holder: connectedAddress,
          credentialType: 3n,
          credentialTypeName: "AWS Certified Solutions Architect",
          issuedAt: BigInt(Math.floor(Date.now() / 1000) - 15768000), // 6 months ago
          expiresAt: BigInt(Math.floor(Date.now() / 1000) + 47304000), // 1.5 years from now
          revoked: false,
          metadata: {
            certificationLevel: "Professional",
            provider: "Amazon Web Services",
            validFrom: "2024-02-15",
            validUntil: "2026-02-15"
          }
        }
      ];
      setCredentials(mockCredentials);
    }
  }, [connectedAddress]);

  const formatDate = (timestamp: bigint) => {
    if (timestamp === 0n) return "Never expires";
    return new Date(Number(timestamp) * 1000).toLocaleDateString();
  };

  const isExpired = (expiresAt: bigint) => {
    if (expiresAt === 0n) return false;
    return Number(expiresAt) * 1000 < Date.now();
  };

  const getCredentialStatus = (credential: Credential) => {
    if (credential.revoked) return "revoked";
    if (isExpired(credential.expiresAt)) return "expired";
    return "active";
  };

  const filteredCredentials = credentials.filter(credential => {
    if (filter === "all") return true;
    return getCredentialStatus(credential) === filter;
  });

  const getStatusBadge = (credential: Credential) => {
    const status = getCredentialStatus(credential);
    
    switch (status) {
      case "active":
        return <span className="badge badge-success">Active</span>;
      case "expired":
        return <span className="badge badge-warning">Expired</span>;
      case "revoked":
        return <span className="badge badge-error">Revoked</span>;
      default:
        return <span className="badge badge-neutral">Unknown</span>;
    }
  };

  if (!connectedAddress) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Connect Your Wallet</h1>
          <p className="text-slate-400">Please connect your wallet to view your credentials</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center flex-col flex-grow pt-10">
      <div className="px-5 w-full max-w-6xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
            <DocumentCheckIcon className="h-10 w-10 text-blue-500" />
            My Credentials
          </h1>
          <p className="text-slate-400">
            View and manage all credentials issued to your wallet
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-center mb-8">
          <div className="tabs tabs-boxed">
            <button
              className={`tab ${filter === "all" ? "tab-active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All ({credentials.length})
            </button>
            <button
              className={`tab ${filter === "active" ? "tab-active" : ""}`}
              onClick={() => setFilter("active")}
            >
              Active ({credentials.filter(c => getCredentialStatus(c) === "active").length})
            </button>
            <button
              className={`tab ${filter === "expired" ? "tab-active" : ""}`}
              onClick={() => setFilter("expired")}
            >
              Expired ({credentials.filter(c => getCredentialStatus(c) === "expired").length})
            </button>
            <button
              className={`tab ${filter === "revoked" ? "tab-active" : ""}`}
              onClick={() => setFilter("revoked")}
            >
              Revoked ({credentials.filter(c => getCredentialStatus(c) === "revoked").length})
            </button>
          </div>
        </div>

        {/* Credentials Grid */}
        {filteredCredentials.length === 0 ? (
          <div className="text-center py-12">
            <DocumentCheckIcon className="h-16 w-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No credentials found</h3>
            <p className="text-slate-400">
              {filter === "all" 
                ? "You don't have any credentials yet. Credentials issued to your wallet will appear here."
                : `No ${filter} credentials found.`
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCredentials.map((credential) => (
              <div key={credential.id} className="bg-base-100 p-6 rounded-3xl hover:shadow-lg transition-shadow">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold mb-2">{credential.credentialTypeName}</h3>
                    {getStatusBadge(credential)}
                  </div>
                  <div className="text-2xl">🎓</div>
                </div>

                {/* Metadata */}
                {credential.metadata && (
                  <div className="mb-4 p-4 bg-base-200 rounded-xl">
                    <h4 className="font-semibold mb-2">Details</h4>
                    <div className="space-y-1 text-sm">
                      {Object.entries(credential.metadata).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="text-slate-400 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                          <span className="font-medium">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Info */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <UserIcon className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-400">Issuer:</span>
                    <Address address={credential.issuer} size="sm" />
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <CalendarIcon className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-400">Issued:</span>
                    <span>{formatDate(credential.issuedAt)}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <ClockIcon className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-400">Expires:</span>
                    <span>{formatDate(credential.expiresAt)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex gap-2">
                  <button className="btn btn-primary btn-sm flex-1">
                    View Details
                  </button>
                  <button className="btn btn-outline btn-sm">
                    Share
                  </button>
                </div>

                {/* Token ID */}
                <div className="mt-4 text-xs text-slate-400">
                  Token ID: {credential.tokenId.toString()}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Statistics */}
        <div className="mt-12 bg-base-200 p-6 rounded-3xl">
          <h3 className="text-xl font-bold mb-4">Credential Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">{credentials.length}</div>
              <div className="text-sm text-slate-400">Total Credentials</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-success">
                {credentials.filter(c => getCredentialStatus(c) === "active").length}
              </div>
              <div className="text-sm text-slate-400">Active</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-warning">
                {credentials.filter(c => getCredentialStatus(c) === "expired").length}
              </div>
              <div className="text-sm text-slate-400">Expired</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-error">
                {credentials.filter(c => getCredentialStatus(c) === "revoked").length}
              </div>
              <div className="text-sm text-slate-400">Revoked</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyCredentials;
