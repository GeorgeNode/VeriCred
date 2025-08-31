"use client";

import { useState } from "react";
import type { NextPage } from "next";
import { ShieldCheckIcon, XCircleIcon, CheckCircleIcon, ClockIcon } from "@heroicons/react/24/outline";
import { IntegerInput, Address } from "~~/components/scaffold-eth";
import { useScaffoldContract } from "~~/hooks/scaffold-eth";

interface CredentialDetails {
  issuer: string;
  holder: string;
  credentialType: bigint;
  issuedAt: bigint;
  expiresAt: bigint;
  revoked: boolean;
}

interface CredentialMetadata {
  issuer: string;
  credentialType: bigint;
  issuedAt: bigint;
  expiresAt: bigint;
}

const VerifyCredential: NextPage = () => {
  const [tokenId, setTokenId] = useState<bigint>(0n);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    isValid: boolean;
    details: CredentialDetails | null;
    metadata: CredentialMetadata | null;
    error?: string;
  } | null>(null);

  const { data: veriCredNFT } = useScaffoldContract({
    contractName: "VeriCredNFT",
  });

  const { data: veriCredRegistry } = useScaffoldContract({
    contractName: "VeriCredRegistry",
  });

  const handleVerify = async () => {
    if (!veriCredNFT || !veriCredRegistry || tokenId === 0n) return;

    setIsVerifying(true);
    try {
      // In a real implementation, you would use the contract read functions
      // For now, we'll simulate the verification
      
      // This is a placeholder - you would replace with actual contract calls
      const mockDetails: CredentialDetails = {
        issuer: "0x1234567890123456789012345678901234567890",
        holder: "0x0987654321098765432109876543210987654321",
        credentialType: 1n,
        issuedAt: BigInt(Math.floor(Date.now() / 1000) - 86400),
        expiresAt: BigInt(Math.floor(Date.now() / 1000) + 31536000), // 1 year from now
        revoked: false,
      };

      setVerificationResult({
        isValid: true,
        details: mockDetails,
        metadata: {
          issuer: mockDetails.issuer,
          credentialType: mockDetails.credentialType,
          issuedAt: mockDetails.issuedAt,
          expiresAt: mockDetails.expiresAt,
        },
      });
    } catch (error) {
      console.error("Verification error:", error);
      setVerificationResult({
        isValid: false,
        details: null,
        metadata: null,
        error: "Failed to verify credential",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleTokenIdChange = (value: string | bigint) => {
    if (typeof value === "string") {
      setTokenId(BigInt(value || "0"));
    } else {
      setTokenId(value);
    }
  };

  const formatDate = (timestamp: bigint) => {
    if (timestamp === 0n) return "Never expires";
    return new Date(Number(timestamp) * 1000).toLocaleDateString();
  };

  const isExpired = (expiresAt: bigint) => {
    if (expiresAt === 0n) return false;
    return Number(expiresAt) * 1000 < Date.now();
  };

  const getCredentialStatus = () => {
    if (!verificationResult) return null;

    const { isValid, details } = verificationResult;

    if (!isValid || !details) {
      return {
        status: "invalid",
        message: "Invalid or non-existent credential",
        icon: <XCircleIcon className="h-8 w-8 text-red-500" />,
        bgColor: "bg-red-50 border-red-200",
        textColor: "text-red-700",
      };
    }

    if (details.revoked) {
      return {
        status: "revoked",
        message: "Credential has been revoked",
        icon: <XCircleIcon className="h-8 w-8 text-red-500" />,
        bgColor: "bg-red-50 border-red-200",
        textColor: "text-red-700",
      };
    }

    if (isExpired(details.expiresAt)) {
      return {
        status: "expired",
        message: "Credential has expired",
        icon: <ClockIcon className="h-8 w-8 text-yellow-500" />,
        bgColor: "bg-yellow-50 border-yellow-200",
        textColor: "text-yellow-700",
      };
    }

    return {
      status: "valid",
      message: "Valid credential",
      icon: <CheckCircleIcon className="h-8 w-8 text-green-500" />,
      bgColor: "bg-green-50 border-green-200",
      textColor: "text-green-700",
    };
  };

  const credentialStatus = getCredentialStatus();

  return (
    <div className="flex items-center flex-col flex-grow pt-10">
      <div className="px-5 w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
            <ShieldCheckIcon className="h-10 w-10 text-green-500" />
            Verify Credentials
          </h1>
          <p className="text-slate-400">
            Instantly verify the authenticity of any credential using blockchain technology
          </p>
        </div>

        {/* Verification Input */}
        <div className="bg-base-100 p-8 rounded-3xl mb-8">
          <h2 className="text-2xl font-bold mb-6">Enter Credential ID</h2>
          
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2">Credential Token ID</label>
              <IntegerInput
                value={tokenId}
                onChange={handleTokenIdChange}
                placeholder="Enter credential ID to verify"
              />
            </div>
            <button
              className="btn btn-primary"
              onClick={handleVerify}
              disabled={tokenId === 0n || isVerifying}
            >
              {isVerifying ? (
                <span className="loading loading-spinner loading-sm"></span>
              ) : (
                "Verify Credential"
              )}
            </button>
          </div>
        </div>

        {/* Verification Results */}
        {verificationResult && (
          <div className="space-y-6">
            {/* Status Card */}
            {credentialStatus && (
              <div className={`p-6 rounded-3xl border-2 ${credentialStatus.bgColor}`}>
                <div className="flex items-center gap-4 mb-4">
                  {credentialStatus.icon}
                  <div>
                    <h3 className={`text-2xl font-bold ${credentialStatus.textColor}`}>
                      {credentialStatus.message}
                    </h3>
                    <p className="text-sm opacity-70">
                      Credential ID: {tokenId.toString()}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Credential Details */}
            {verificationResult.details && (
              <div className="bg-base-100 p-8 rounded-3xl">
                <h3 className="text-2xl font-bold mb-6">Credential Details</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Issuer</label>
                      <Address address={verificationResult.details.issuer} />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Holder</label>
                      <Address address={verificationResult.details.holder} />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Credential Type</label>
                      <div className="text-lg font-medium">
                        {verificationResult.details.credentialType.toString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Issued Date</label>
                      <div className="text-lg font-medium">
                        {formatDate(verificationResult.details.issuedAt)}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Expiration Date</label>
                      <div className="text-lg font-medium">
                        {formatDate(verificationResult.details.expiresAt)}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Status</label>
                      <div className="flex items-center gap-2">
                        <span className={`badge ${verificationResult.details.revoked ? 'badge-error' : 'badge-success'}`}>
                          {verificationResult.details.revoked ? 'Revoked' : 'Active'}
                        </span>
                        {isExpired(verificationResult.details.expiresAt) && (
                          <span className="badge badge-warning">Expired</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Error Display */}
            {verificationResult.error && (
              <div className="alert alert-error">
                <XCircleIcon className="h-6 w-6" />
                <span>{verificationResult.error}</span>
              </div>
            )}
          </div>
        )}

        {/* Information Section */}
        <div className="mt-8 bg-base-200 p-6 rounded-3xl">
          <h3 className="text-xl font-bold mb-4">How Verification Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="stat">
              <div className="stat-figure text-blue-500">
                <ShieldCheckIcon className="h-8 w-8" />
              </div>
              <div className="stat-title">Blockchain Security</div>
              <div className="stat-desc">
                All credentials are stored on-chain and cannot be tampered with
              </div>
            </div>
            
            <div className="stat">
              <div className="stat-figure text-green-500">
                <CheckCircleIcon className="h-8 w-8" />
              </div>
              <div className="stat-title">Instant Verification</div>
              <div className="stat-desc">
                Verify any credential instantly without contacting the issuer
              </div>
            </div>
            
            <div className="stat">
              <div className="stat-figure text-purple-500">
                <ClockIcon className="h-8 w-8" />
              </div>
              <div className="stat-title">Expiration Tracking</div>
              <div className="stat-desc">
                Automatic expiration checking ensures credentials remain valid
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyCredential;
