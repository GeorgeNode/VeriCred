"use client";

import { useState, useEffect } from "react";
import type { NextPage } from "next";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { UserPlusIcon, BuildingOfficeIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { Address, AddressInput } from "~~/components/scaffold-eth";
import { useScaffoldContract } from "~~/hooks/scaffold-eth";

interface Issuer {
  address: string;
  name: string;
  description: string;
  verified: boolean;
  credentialsIssued: number;
  joinedDate: string;
}

interface CredentialType {
  id: bigint;
  name: string;
  description: string;
}

const IssuersPage: NextPage = () => {
  const { address: connectedAddress } = useAccount();
  const [newIssuerAddress, setNewIssuerAddress] = useState("");
  const [issuers, setIssuers] = useState<Issuer[]>([]);
  const [credentialTypes, setCredentialTypes] = useState<CredentialType[]>([]);

  const { data: veriCredRegistry } = useScaffoldContract({
    contractName: "VeriCredRegistry",
  });

  const { writeContract: addIssuer, data: addIssuerHash, isPending: isAddIssuerPending } = useWriteContract();

  const { isLoading: isAddIssuerConfirming, isSuccess: isAddIssuerConfirmed } = useWaitForTransactionReceipt({
    hash: addIssuerHash,
  });

  // Mock data for demonstration
  useEffect(() => {
    const mockIssuers: Issuer[] = [
      {
        address: "0x1234567890123456789012345678901234567890",
        name: "University of Technology",
        description: "Leading institution in computer science and engineering education",
        verified: true,
        credentialsIssued: 1247,
        joinedDate: "2024-01-15",
      },
      {
        address: "0x0987654321098765432109876543210987654321",
        name: "Professional Certification Board",
        description: "Official certification body for professional IT certifications",
        verified: true,
        credentialsIssued: 856,
        joinedDate: "2024-02-20",
      },
      {
        address: "0x1111111111111111111111111111111111111111",
        name: "Healthcare Training Institute",
        description: "Specialized training and certification for healthcare professionals",
        verified: false,
        credentialsIssued: 234,
        joinedDate: "2024-03-10",
      },
    ];

    const mockCredentialTypes: CredentialType[] = [
      { id: 0n, name: "High School Diploma", description: "Secondary education completion certificate" },
      { id: 1n, name: "Bachelor's Degree", description: "Undergraduate degree in various fields" },
      { id: 2n, name: "Master's Degree", description: "Graduate degree for advanced studies" },
      { id: 3n, name: "Professional Certificate", description: "Industry-specific professional certification" },
      { id: 4n, name: "Training Completion", description: "Specialized training program completion" },
    ];

    setIssuers(mockIssuers);
    setCredentialTypes(mockCredentialTypes);
  }, []);

  const handleAddIssuer = async () => {
    if (!veriCredRegistry || !newIssuerAddress) return;

    try {
      addIssuer({
        address: veriCredRegistry.address,
        abi: veriCredRegistry.abi,
        functionName: "addIssuer",
        args: [newIssuerAddress],
      });
    } catch (error) {
      console.error("Error adding issuer:", error);
    }
  };

  return (
    <div className="flex items-center flex-col flex-grow pt-10">
      <div className="px-5 w-full max-w-6xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
            <BuildingOfficeIcon className="h-10 w-10 text-purple-500" />
            Issuer Registry
          </h1>
          <p className="text-slate-400">
            Authorized institutions that can issue credentials on VeriCred
          </p>
        </div>

        {/* Add Issuer Section (Admin Only) */}
        <div className="bg-base-100 p-8 rounded-3xl mb-8">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <UserPlusIcon className="h-6 w-6 text-blue-500" />
            Add New Issuer
            <span className="badge badge-warning ml-2">Admin Only</span>
          </h2>
          
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2">Issuer Address</label>
              <AddressInput
                value={newIssuerAddress}
                onChange={setNewIssuerAddress}
                placeholder="0x..."
              />
            </div>
            <button
              className="btn btn-primary"
              onClick={handleAddIssuer}
              disabled={isAddIssuerPending || isAddIssuerConfirming || !newIssuerAddress}
            >
              {isAddIssuerPending || isAddIssuerConfirming ? (
                <span className="loading loading-spinner loading-sm"></span>
              ) : (
                "Add Issuer"
              )}
            </button>
          </div>

          {isAddIssuerConfirmed && (
            <div className="alert alert-success mt-4">
              <span>Issuer added successfully!</span>
            </div>
          )}

          <div className="mt-4 text-sm text-slate-400">
            <p>Only contract administrators can add new issuers to the registry.</p>
          </div>
        </div>

        {/* Issuers List */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6">Registered Issuers</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {issuers.map((issuer, index) => (
              <div key={index} className="bg-base-100 p-6 rounded-3xl hover:shadow-lg transition-shadow">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold mb-1">{issuer.name}</h3>
                    <div className="flex items-center gap-2">
                      {issuer.verified ? (
                        <span className="badge badge-success gap-1">
                          <ShieldCheckIcon className="h-3 w-3" />
                          Verified
                        </span>
                      ) : (
                        <span className="badge badge-warning">Pending</span>
                      )}
                    </div>
                  </div>
                  <div className="text-2xl">🏢</div>
                </div>

                {/* Description */}
                <p className="text-slate-400 text-sm mb-4">{issuer.description}</p>

                {/* Address */}
                <div className="mb-4">
                  <label className="block text-xs text-slate-400 mb-1">Address</label>
                  <Address address={issuer.address} size="sm" />
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary">{issuer.credentialsIssued}</div>
                    <div className="text-xs text-slate-400">Credentials Issued</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-secondary">{issuer.joinedDate}</div>
                    <div className="text-xs text-slate-400">Joined Date</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button className="btn btn-primary btn-sm flex-1">
                    View Profile
                  </button>
                  <button className="btn btn-outline btn-sm">
                    Contact
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Credential Types */}
        <div className="bg-base-200 p-8 rounded-3xl">
          <h2 className="text-2xl font-bold mb-6">Available Credential Types</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {credentialTypes.map((type) => (
              <div key={type.id.toString()} className="bg-base-100 p-4 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold">{type.name}</h3>
                  <span className="badge badge-neutral">ID: {type.id.toString()}</span>
                </div>
                <p className="text-slate-400 text-sm">{type.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <p className="text-slate-400 text-sm mb-4">
              Need a new credential type? Contact an administrator to add it to the registry.
            </p>
            <button className="btn btn-outline btn-sm">
              Request New Type
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-8 bg-base-100 p-6 rounded-3xl">
          <h3 className="text-xl font-bold mb-4">Registry Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">{issuers.length}</div>
              <div className="text-sm text-slate-400">Total Issuers</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-success">
                {issuers.filter(i => i.verified).length}
              </div>
              <div className="text-sm text-slate-400">Verified Issuers</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-info">{credentialTypes.length}</div>
              <div className="text-sm text-slate-400">Credential Types</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-secondary">
                {issuers.reduce((sum, issuer) => sum + issuer.credentialsIssued, 0)}
              </div>
              <div className="text-sm text-slate-400">Total Credentials</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssuersPage;
