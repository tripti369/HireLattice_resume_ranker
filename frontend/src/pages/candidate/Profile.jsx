import { useEffect } from "react";
import { useUser } from "@/lib/clerk.jsx";
import { useForm } from "react-hook-form";
import { User, Save } from "lucide-react";
import { candidateAPI } from "@/lib/services.js";
import { Card } from "@/components/ui/Card.jsx";
import { Input } from "@/components/ui/Input.jsx";
import Button from "@/components/ui/Button.jsx";
import { getInitials } from "@/lib/utils.js";
import toast from "react-hot-toast";
import { useState } from "react";

export default function CandidateProfile() {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    setLoading(true);
    candidateAPI.getMyProfile()
      .then(r => reset(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await candidateAPI.updateMyProfile(data);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">My Profile</h1>
        <p className="text-surface-400 text-sm mt-1">Keep your profile updated for better job matches</p>
      </div>

      {/* Avatar */}
      <Card>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold">
            {getInitials(user?.firstName, user?.lastName)}
          </div>
          <div>
            <p className="font-semibold text-white text-lg">{user?.firstName} {user?.lastName}</p>
            <p className="text-sm text-surface-400">{user?.emailAddresses?.[0]?.emailAddress}</p>
            <p className="text-xs text-emerald-400 mt-0.5">Candidate</p>
          </div>
        </div>
      </Card>

      {/* Form */}
      <Card>
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-primary-400" /> Personal Information
        </h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" {...register("firstName", { required: "Required" })} error={errors.firstName?.message} />
            <Input label="Last Name" {...register("lastName", { required: "Required" })} error={errors.lastName?.message} />
          </div>
          <Input label="Phone Number" placeholder="+1 (555) 000-0000" {...register("phone")} />
          <Input label="Location" placeholder="City, Country" {...register("location")} />
          <Input label="LinkedIn URL" placeholder="https://linkedin.com/in/yourprofile" {...register("linkedinUrl")} />
          <div className="flex justify-end pt-2">
            <Button type="submit" loading={saving} className="flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
