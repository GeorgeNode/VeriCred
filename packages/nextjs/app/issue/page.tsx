"use client";

import { useState } from "react";
import type { NextPage } from "next";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { AcademicCapIcon, UserPlusIcon } from "@heroicons/react/24/outline";
import { Address, AddressInput, IntegerInput } from "~~/components/scaffold-eth";
import { useScaffoldContract } from "~~/hooks/scaffold-eth";

const IssueCredential: NextPage = () => {
  const { address: connectedAddress } = useAccount();
  const [recipient, setRecipient] = useState("");
  const [credentialTypeId, setCredentialTypeId] = useState<bigint>(0n);
  const [expiresAt, setExpiresAt] = useState<bigint>(0n);
  const [metadata, setMetadata] = useState("");
  const [credentialTypeName, setCredentialTypeName] = useState("");
  const [credentialTypeDescription, setCredentialTypeDescription] = useState("");

  const { data: veriCredNFT } = useScaffoldContract({
    contractName: "VeriCredNFT",
  });

  const { data: veriCredRegistry } = useScaffoldContract({
    contractName: "VeriCredRegistry",
  });

  const { writeContract: issueCredential, data: issueHash, isPending: isIssuePending } = useWriteContract();
  const { writeContract: addCredentialType, data: addTypeHash, isPending: isAddTypePending } = useWriteContract();

  const { isLoading: isIssueConfirming, isSuccess: isIssueConfirmed } = useWaitForTransactionReceipt({
    hash: issueHash,
  });

  const { isLoading: isAddTypeConfirming, isSuccess: isAddTypeConfirmed } = useWaitForTransactionReceipt({
    hash: addTypeHash,
  });

  const handleIssueCredential = async () => {
    if (!veriCredNFT || !recipient || !metadata) return;

    try {
      issueCredential({
        address: veriCredNFT.address,
        abi: veriCredNFT.abi,
        functionName: "issueCredential",
        args: [recipient, credentialTypeId, expiresAt, metadata],
      });
    } catch (error) {
      console.error("Error issuing credential:", error);
    }
  };

  const handleAddCredentialType = async () => {
    if (!veriCredRegistry || !credentialTypeName || !credentialTypeDescription) return;

    try {
      addCredentialType({
        address: veriCredRegistry.address,
        abi: veriCredRegistry.abi,
        functionName: "addCredentialType",
        args: [credentialTypeName, credentialTypeDescription],
      });
    } catch (error) {
      console.error("Error adding credential type:", error);
    }
  };

  const getExpirationTimestamp = (months: number) => {
    const now = new Date();
    now.setMonth(now.getMonth() + months);
    return BigInt(Math.floor(now.getTime() / 1000));
  };

  if (!connectedAddress) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Connect Your Wallet</h1>
          <p className="text-slate-400">Please connect your wallet to issue credentials</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center flex-col flex-grow pt-10">
      <div className="px-5 w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
            <AcademicCapIcon className="h-10 w-10 text-blue-500" />
            Issue Credentials
          </h1>
          <p className="text-slate-400">
            Issue tamper-proof digital credentials on the blockchain
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Credential Type */}
          <div className="bg-base-100 p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <UserPlusIcon className="h-6 w-6 text-purple-500" />
              Add Credential Type
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Credential Type Name</label>
                <input
                  type="text"
                  className="input input-bordered w-full"
                  placeholder="e.g., Bachelor of Science in Computer Science"
                  value={credentialTypeName}
                  onChange={(e) => setCredentialTypeName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  className="textarea textarea-bordered w-full h-24"
                  placeholder="Detailed description of the credential type..."
                  value={credentialTypeDescription}
                  onChange={(e) => setCredentialTypeDescription(e.target.value)}
                />
              </div>

              <button
                className="btn btn-secondary w-full"
                onClick={handleAddCredentialType}
                disabled={isAddTypePending || isAddTypeConfirming || !credentialTypeName || !credentialTypeDescription}
              >
                {isAddTypePending || isAddTypeConfirming ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : (
                  "Add Credential Type"
                )}
              </button>

              {isAddTypeConfirmed && (
                <div className="alert alert-success">
                  <span>Credential type added successfully!</span>
                </div>
              )}
            </div>
          </div>

          {/* Issue Credential */}
          <div className="bg-base-100 p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <AcademicCapIcon className="h-6 w-6 text-blue-500" />
              Issue Credential
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Recipient Address</label>
                <AddressInput
                  value={recipient}
                  onChange={setRecipient}
                  placeholder="0x..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Credential Type ID</label>
                <IntegerInput
                  value={credentialTypeId}
                  onChange={setCredentialTypeId}
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Expiration</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setExpiresAt(getExpirationTimestamp(12))}
                  >
                    1 Year
                  </button>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setExpiresAt(getExpirationTimestamp(60))}
                  >
                    5 Years
                  </button>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setExpiresAt(0n)}
                  >
                    Never
                  </button>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {expiresAt > 0n ? `Expires: ${new Date(Number(expiresAt) * 1000).toLocaleDateString()}` : "Never expires"}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Metadata (JSON)</label>
                <textarea
                  className="textarea textarea-bordered w-full h-32"
                  placeholder={`{
  "studentName": "John Doe",
  "degree": "Bachelor of Science",
  "major": "Computer Science",
  "gpa": "3.8",
  "graduationDate": "2024-05-15",
  "institution": "University of Technology"
}`}
                  value={metadata}
                  onChange={(e) => setMetadata(e.target.value)}
                />
              </div>

              <button
                className="btn btn-primary w-full"
                onClick={handleIssueCredential}
                disabled={isIssuePending || isIssueConfirming || !recipient || !metadata}
              >
                {isIssuePending || isIssueConfirming ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : (
                  "Issue Credential"
                )}
              </button>

              {isIssueConfirmed && (
                <div className="alert alert-success">
                  <span>Credential issued successfully!</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-base-200 p-6 rounded-3xl">
          <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="stat">
              <div className="stat-title">Common Credential Types</div>
              <div className="stat-value text-sm">
                <div className="space-y-1">
                  <div>0: High School Diploma</div>
                  <div>1: Bachelor's Degree</div>
                  <div>2: Master's Degree</div>
                  <div>3: Professional Certificate</div>
                </div>
              </div>
            </div>
            
            <div className="stat">
              <div className="stat-title">Required Role</div>
              <div className="stat-value text-sm">
                Only registered issuers can issue credentials. Contact admin to become an issuer.
              </div>
            </div>
            
            <div className="stat">
              <div className="stat-title">Gas Optimization</div>
              <div className="stat-value text-sm">
                Batch operations available. Issue multiple credentials in a single transaction.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueCredential;
