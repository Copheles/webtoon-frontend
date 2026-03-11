import { useEffect, useState, type ChangeEvent } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useProfileQuery,
  useUpdateProfileMutation,
  useUploadAvatarMutation,
  useDeleteAvatarMutation,
} from "@/features/profile/profile.hooks";
import { getAvatarUrl } from "@/features/profile/profile.api";
import { toApiClientError } from "@/lib/api-client";

const AVATAR_ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
] as const;
const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024;

function getUserInitials(name: string | null | undefined): string {
  if (!name?.trim()) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function toRoleLabel(role: string): string {
  if (role === "admin") return "Admin";
  if (role === "author") return "Author";
  return "User";
}

export function ProfilePage() {
  const [editName, setEditName] = useState("");

  const profileQuery = useProfileQuery();
  const updateMutation = useUpdateProfileMutation();
  const uploadMutation = useUploadAvatarMutation();
  const deleteMutation = useDeleteAvatarMutation();

  const user = profileQuery.data;

  useEffect(() => {
    if (user) {
      setEditName(user.name ?? "");
    }
  }, [user?.id, user?.name]);

  const handleSaveName = async () => {
    if (editName === (user?.name ?? "")) return;
    try {
      await updateMutation.mutateAsync({
        name: editName.trim() || null,
      });
    } catch {
      /* Handled by mutation state */
    }
  };

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      !AVATAR_ALLOWED_TYPES.includes(file.type as (typeof AVATAR_ALLOWED_TYPES)[number])
    ) {
      return;
    }
    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      return;
    }

    try {
      await uploadMutation.mutateAsync(file);
    } catch {
      /* Handled by mutation state */
    }
    e.target.value = "";
  };

  const handleDeleteAvatar = async () => {
    if (!window.confirm("Remove your avatar?")) return;
    try {
      await deleteMutation.mutateAsync();
    } catch {
      /* Handled by mutation state */
    }
  };

  const error =
    updateMutation.isError || uploadMutation.isError || deleteMutation.isError
      ? toApiClientError(
          updateMutation.error || uploadMutation.error || deleteMutation.error,
        ).message
      : null;

  if (profileQuery.isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">My Profile</h1>
        <div className="p-12 text-center text-sm text-muted-foreground">
          Loading profile...
        </div>
      </div>
    );
  }

  if (profileQuery.isError || !user) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">My Profile</h1>
        <Alert className="rounded-md border-destructive/50 bg-destructive/10">
          <AlertTitle>Failed to load profile</AlertTitle>
          <AlertDescription>
            {profileQuery.isError
              ? toApiClientError(profileQuery.error).message
              : "User not found."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const isEditingName = editName !== (user.name ?? "");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">My Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account information and avatar.
        </p>
      </div>

      {error && (
        <Alert className="rounded-md border-destructive/50 bg-destructive/10 text-destructive [&>h5]:text-destructive">
          <AlertTitle>Action failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card className="rounded-lg border border-border">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Avatar</CardTitle>
          <CardDescription>
            Upload a profile picture. JPG, PNG, GIF, or WebP. Max 5MB.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-6">
            <Avatar className="h-24 w-24 border-2 border-border">
              {user.avatarUrl ? (
                <AvatarImage
                  src={getAvatarUrl(user.id)}
                  alt={user.name ?? "Avatar"}
                />
              ) : null}
              <AvatarFallback className="bg-primary/10 text-2xl font-semibold text-primary">
                {getUserInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-2">
              <Input
                type="file"
                accept={AVATAR_ALLOWED_TYPES.join(",")}
                onChange={handleAvatarChange}
                disabled={uploadMutation.isPending}
                className="max-w-xs"
              />
              {user.avatarUrl && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-fit text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={handleDeleteAvatar}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? "Removing..." : "Remove avatar"}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-lg border border-border">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Profile information</CardTitle>
          <CardDescription>
            Your email and role are read-only. You can update your display name.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-email">Email</Label>
              <Input
                id="profile-email"
                value={user.email}
                disabled
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-role">Role</Label>
              <Input
                id="profile-role"
                value={toRoleLabel(user.role)}
                disabled
                className="bg-muted/50"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-name">Display name</Label>
            <div className="flex gap-2">
              <Input
                id="profile-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Your name"
                className="max-w-xs"
              />
              <Button
                onClick={handleSaveName}
                disabled={updateMutation.isPending || !isEditingName}
              >
                {updateMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Joined{" "}
            {new Date(user.createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
