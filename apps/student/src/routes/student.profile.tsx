import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, Camera } from "lucide-react";
import { useEffect, useState } from "react";
import { EditableProfileField } from "../../../profile-field";
import { countryDisplayName } from "../../../countries";
import { getProfile, updateProfileAvatar, updateProfileField, uploadProfileImage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
export const Route = createFileRoute("/student/profile")({
  component: Profile,
});

interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  country: string;
  bio: string;
  role: string;
  id: string;
  avatar: string | null;
}

const emptyProfile: ProfileData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  country: "",
  bio: "",
  role: "Student",
  id: "",
  avatar: null,
};

function Profile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [emailNotice, setEmailNotice] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoSuccess, setPhotoSuccess] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || "Student";
  const avatar = profile.avatar ?? user?.avatar ?? null;

  useEffect(() => {
    let active = true;
    getProfile()
      .then((data) => {
        if (!active) return;
        setProfile({
          firstName: data?.first_name ?? "",
          lastName: data?.second_name ?? "",
          email: data?.email ?? "",
          phone: data?.phone ?? "",
          dateOfBirth:
            typeof data?.date_of_birth === "string" ? data.date_of_birth.slice(0, 10) : "",
          country: countryDisplayName(String(data?.country ?? "")),
          bio: data?.bio ?? "",
          role: data?.role ?? "Student",
          id: data?.id ?? "",
          avatar: data?.avatar ?? null,
        });
      })
      .catch((cause: unknown) => {
        if (active)
          setError(cause instanceof Error ? cause.message : "Could not load your profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveField(field: string, value: string, key: keyof ProfileData) {
    const result = await updateProfileField(field, value);
    setProfile((current) => ({ ...current, [key]: value }));
    if (user && (field === "first_name" || field === "second_name")) {
      const firstName = field === "first_name" ? value : profile.firstName;
      const secondName = field === "second_name" ? value : profile.lastName;
      setUser({
        ...user,
        first_name: firstName,
        last_name: secondName,
        full_name: `${firstName} ${secondName}`.trim(),
      });
    } else if (user && field === "email" && !result.emailPending) {
      setUser({ ...user, email: value });
    }
    if (field === "email") {
      setEmailNotice(
        result.emailPending
          ? "Confirm the email change using the message sent to your new address."
          : "Email updated.",
      );
    }
  }

  async function handlePhotoUpload(file?: File) {
    if (!file) return;
    setPhotoError(null);
    setPhotoSuccess(null);
    setPhotoUploading(true);
    try {
      const uploadedUrl = await uploadProfileImage(file);
      const savedAvatar = await updateProfileAvatar(uploadedUrl);
      setProfile((current) => ({ ...current, avatar: savedAvatar }));
      if (user) setUser({ ...user, avatar: savedAvatar });
      setPhotoFailed(false);
      setPhotoSuccess("Profile photo updated.");
    } catch (cause) {
      setPhotoError(
        cause instanceof Error ? cause.message : "Could not update your profile photo.",
      );
    } finally {
      setPhotoUploading(false);
    }
  }

  return (
    <div className="-mx-3 -mt-4 min-h-[calc(100vh-4rem)] bg-[#f9fafb] pb-8 dark:bg-background sm:-mx-6 sm:-mt-6 lg:-mx-8 lg:-mt-8">
      <div
        className="absolute left-0 right-0 top-0 h-[200px] bg-[#166534] dark:bg-[#111b16] sm:h-[220px]"
        aria-hidden="true"
      />
      <main className="relative mx-auto flex max-w-[1100px] flex-col gap-5 px-4 pb-8 pt-20 sm:px-5 sm:pt-[100px]">
        <section className="relative flex min-h-[120px] flex-col items-center rounded-2xl border border-gray-200 bg-card px-5 pb-5 pt-[60px] text-center shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-7 sm:py-5 sm:pl-40 sm:text-left">
          <div className="absolute left-1/2 top-[-60px] grid h-[120px] w-[120px] -translate-x-1/2 place-items-center overflow-hidden rounded-full border-[5px] border-card bg-gradient-to-br from-amber-200 via-orange-100 to-emerald-100 text-3xl font-bold text-[#166534] shadow-md sm:left-[30px] sm:top-[-50px] sm:h-[140px] sm:w-[140px] sm:translate-x-0 sm:text-4xl">
            {avatar && !photoFailed ? (
              <img
                src={avatar}
                alt={`${fullName}'s profile`}
                className="h-full w-full object-cover"
                onError={() => setPhotoFailed(true)}
              />
            ) : (
              `${profile.firstName[0] ?? ""}${profile.lastName[0] ?? ""}`
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold text-[#166534] dark:text-emerald-300">{fullName}</h1>
            <p className="mt-1 truncate text-sm font-semibold text-[#166534] dark:text-emerald-300">
              {profile.email}
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm font-medium text-[#166534] dark:text-emerald-300 sm:justify-start">
              {profile.country && <span>{profile.country}</span>}
              {profile.phone && <span>{profile.phone}</span>}
            </div>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition hover:bg-muted focus-within:ring-2 focus-within:ring-ring">
              <Camera className="h-4 w-4" aria-hidden="true" />
              {photoUploading ? "Uploading photo..." : "Change profile photo"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={photoUploading}
                onChange={(event) => {
                  void handlePhotoUpload(event.currentTarget.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          </div>
        </section>

        {error && (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4" />
            {error}
          </p>
        )}
        {emailNotice && (
          <p
            role="status"
            className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground"
          >
            {emailNotice}
          </p>
        )}
        {photoError && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {photoError}
          </p>
        )}
        {photoSuccess && (
          <p
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
          >
            {photoSuccess}
          </p>
        )}

        <div className="grid items-start gap-5 min-[1200px]:grid-cols-[1.8fr_1fr]">
          <section
            className="rounded-xl border border-gray-200 bg-card p-5 sm:p-6"
            aria-labelledby="personal-information-title"
          >
            <h2
              id="personal-information-title"
              className="mb-5 border-b border-gray-200 pb-4 text-lg font-medium text-foreground dark:border-border"
            >
              Personal Information
            </h2>
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <EditableProfileField
                  label="First Name"
                  value={profile.firstName}
                  onSave={(value) => saveField("first_name", value, "firstName")}
                />
                <EditableProfileField
                  label="Second Name"
                  value={profile.lastName}
                  onSave={(value) => saveField("second_name", value, "lastName")}
                />
              </div>
              <EditableProfileField
                label="Email"
                type="email"
                value={profile.email}
                onSave={(value) => saveField("email", value, "email")}
              />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <EditableProfileField
                  label="Phone"
                  type="tel"
                  value={profile.phone}
                  onSave={(value) => saveField("phone", value, "phone")}
                />
                <EditableProfileField
                  label="Date of Birth"
                  type="date"
                  value={profile.dateOfBirth}
                  onSave={(value) => saveField("date_of_birth", value, "dateOfBirth")}
                />
              </div>
              <EditableProfileField
                label="Country"
                type="country"
                value={profile.country}
                onSave={(value) => saveField("country", value, "country")}
              />
            </div>
          </section>

          <aside className="flex flex-col gap-5">
            <section
              className="rounded-xl border border-gray-200 bg-card p-5 sm:p-6"
              aria-labelledby="account-status-title"
            >
              <h2
                id="account-status-title"
                className="mb-5 border-b border-gray-200 pb-4 text-lg font-medium text-foreground dark:border-border"
              >
                Account Status
              </h2>
              <dl className="flex flex-col gap-4">
                <StatusRow label="Account Type" value={profile.role} />
                <StatusRow label="Status" value={error ? "Unavailable" : "Profile loaded"} />
                <StatusRow label="Student ID" value={profile.id || "Not available"} />
                <StatusRow label="Member Since" value="Not available" last />
              </dl>
            </section>

            <section
              className="rounded-xl border border-gray-200 bg-card p-5 sm:p-6"
              aria-labelledby="profile-bio-title"
            >
              <h2
                id="profile-bio-title"
                className="mb-4 border-b border-gray-200 pb-4 text-lg font-medium text-foreground dark:border-border"
              >
                Biography
              </h2>
              <EditableProfileField
                label="About you"
                type="textarea"
                value={profile.bio}
                onSave={(value) => saveField("bio", value, "bio")}
              />
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

function StatusRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-4 pb-3 ${last ? "" : "border-b border-gray-200 dark:border-border"}`}
    >
      <dt className="text-sm font-semibold text-[#166534] dark:text-emerald-300">{label}</dt>
      <dd className="text-right text-sm font-semibold text-foreground">{value}</dd>
    </div>
  );
}

export default Profile;
