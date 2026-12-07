
"use client";

import { useState } from "react";

type Profile = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

type FieldErrors = Partial<Record<keyof Profile, string[]>>;

const initialPassword = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function ProfileClient({
  initialProfile,
}: {
  initialProfile: Profile;
}) {
  const [profile, setProfile] = useState(initialProfile);
  const [password, setPassword] = useState(initialPassword);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [profileErrors, setProfileErrors] = useState<FieldErrors>({});
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  function updateProfileField(field: keyof Profile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
    setProfileErrors((current) => ({ ...current, [field]: undefined }));
    setProfileMessage("");
    setProfileSuccess(false);
  }

  async function handleProfileSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setProfileLoading(true);
    setProfileMessage("");
    setProfileErrors({});
    setProfileSuccess(false);

    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
          address: profile.address,
          city: profile.city,
          state: profile.state,
          postalCode: profile.postalCode,
          country: profile.country,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setProfileMessage(data.message || "Unable to update profile.");
        setProfileErrors(data.errors || {});
        return;
      }

      setProfile(data.user);
      setProfileSuccess(true);
      setProfileMessage("Your profile has been updated successfully.");
    } catch {
      setProfileMessage("Something went wrong. Please try again.");
    } finally {
      setProfileLoading(false);
    }
  }

  async function handlePasswordSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordSuccess(false);

    if (password.newPassword !== password.confirmPassword) {
      setPasswordMessage("New password and confirm password do not match.");
      return;
    }

    setPasswordLoading(true);

    try {
      const response = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setPasswordMessage(data.message || "Unable to change password.");
        return;
      }

      setPassword(initialPassword);
      setPasswordSuccess(true);
      setPasswordMessage("Your password has been changed successfully.");
    } catch {
      setPasswordMessage("Something went wrong. Please try again.");
    } finally {
      setPasswordLoading(false);
    }
  }

  function inputClassName() {
    return "mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
  }

  function renderField(
    label: string,
    field: keyof Profile,
    placeholder: string,
    required = false
  ) {
    return (
      <div>
        <label
          htmlFor={field}
          className="text-sm font-medium text-gray-700"
        >
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>

        <input
          id={field}
          name={field}
          type="text"
          value={profile[field]}
          onChange={(event) =>
            updateProfileField(field, event.target.value)
          }
          placeholder={placeholder}
          required={required}
          maxLength={field === "address" ? 200 : 80}
          className={inputClassName()}
        />

        {profileErrors[field]?.map((error) => (
          <p key={error} className="mt-1 text-xs text-red-600">
            {error}
          </p>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-medium text-blue-600">Your Account</p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          My Profile
        </h1>
        <p className="mt-2 text-gray-500">
          Manage your personal information and account security.
        </p>
      </div>

      <form
        onSubmit={handleProfileSubmit}
        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-6 border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Personal Information
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update your name and contact details.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {renderField("Full Name", "name", "Enter your full name", true)}

          <div>
            <label
              htmlFor="email"
              className="text-sm font-medium text-gray-700"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={profile.email}
              disabled
              className={`${inputClassName()} cursor-not-allowed bg-gray-100`}
            />
            <p className="mt-1 text-xs text-gray-500">
              Email address cannot be changed here.
            </p>
          </div>

          {renderField("Phone Number", "phone", "10-digit phone number")}
          {renderField("Address", "address", "House number, street, area")}
          {renderField("City", "city", "Enter your city")}
          {renderField("State", "state", "Enter your state")}
          {renderField("Postal Code", "postalCode", "6-digit PIN code")}
          {renderField("Country", "country", "Enter your country")}
        </div>

        {profileMessage && (
          <p
            role="status"
            className={`mt-5 rounded-lg p-3 text-sm ${
              profileSuccess
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {profileMessage}
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={profileLoading}
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {profileLoading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-6 border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Change Password
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Choose a strong password to keep your account secure.
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label
              htmlFor="currentPassword"
              className="text-sm font-medium text-gray-700"
            >
              Current Password
            </label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              required
              value={password.currentPassword}
              onChange={(event) =>
                setPassword((current) => ({
                  ...current,
                  currentPassword: event.target.value,
                }))
              }
              className={inputClassName()}
            />
          </div>

          <div>
            <label
              htmlFor="newPassword"
              className="text-sm font-medium text-gray-700"
            >
              New Password
            </label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
              value={password.newPassword}
              onChange={(event) =>
                setPassword((current) => ({
                  ...current,
                  newPassword: event.target.value,
                }))
              }
              className={inputClassName()}
            />
            <p className="mt-1 text-xs text-gray-500">
              Use at least 8 characters.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="text-sm font-medium text-gray-700"
            >
              Confirm New Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              value={password.confirmPassword}
              onChange={(event) =>
                setPassword((current) => ({
                  ...current,
                  confirmPassword: event.target.value,
                }))
              }
              className={inputClassName()}
            />
          </div>
        </div>

        {passwordMessage && (
          <p
            role="status"
            className={`mt-5 rounded-lg p-3 text-sm ${
              passwordSuccess
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {passwordMessage}
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={passwordLoading}
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {passwordLoading ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>
    </div>
  );
}
