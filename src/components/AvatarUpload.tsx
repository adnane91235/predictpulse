import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function AvatarUpload() {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);

      if (!event.target.files || event.target.files.length === 0) {
        return;
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}/${Date.now()}.${fileExt}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, {
          upsert: true
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update user record
      const { error: updateError } = await supabase
        .from('users')
        .update({ avatar_url: publicUrl })
        .eq('id', user?.id);

      if (updateError) {
        throw updateError;
      }

      setAvatarUrl(publicUrl);
      
      // Update localStorage
      const storedUser = localStorage.getItem('predictplus_user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        userData.avatarUrl = publicUrl;
        localStorage.setItem('predictplus_user', JSON.stringify(userData));
      }

      toast.success("Avatar updated successfully!");
      
      // Reload page to update avatar everywhere
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error("Failed to upload avatar. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "16px"
    }}>
      <div style={{
        position: "relative",
        width: "120px",
        height: "120px"
      }}>
        <div style={{
          width: "100%",
          height: "100%",
          borderRadius: "50%",
          border: "3px solid var(--pp-line)",
          background: avatarUrl ? "transparent" : "var(--pp-chip)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
          {avatarUrl ? (
            <img 
              src={avatarUrl} 
              alt="Profile avatar"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover"
              }}
            />
          ) : (
            <svg 
              width="48" 
              height="48" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
              style={{ color: "var(--pp-text-secondary)" }}
            >
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          )}
        </div>
        
        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          size="sm"
          style={{
            position: "absolute",
            bottom: "0",
            right: "0",
            width: "36px",
            height: "36px",
            padding: 0,
            borderRadius: "50%",
            background: "var(--pp-primary)",
            color: "#fff",
            border: "2px solid var(--pp-surface)",
            boxShadow: "0 2px 8px var(--pp-primary-glow)"
          }}
        >
          {uploading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Camera size={16} />
          )}
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileSelect}
        style={{ display: "none" }}
      />

      <p style={{
        fontSize: "12px",
        color: "var(--pp-text-secondary)",
        textAlign: "center",
        maxWidth: "280px"
      }}>
        Click the camera icon to upload a profile picture (Max 5MB)
      </p>
    </div>
  );
}
