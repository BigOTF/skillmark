export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type UserRole = "platform_admin" | "org_admin" | "manager" | "staff";
export type TenantStatus = "active" | "suspended" | "archived";
export type FrameworkStatus = "draft" | "published";
export type SkillType = "technical" | "behavioral";
export type RoleProfileStatus = "draft" | "published";
export type CampaignScope = "org_wide" | "team" | "individual";
export type CampaignStatus = "draft" | "active" | "closed";
export type AssessmentStatus = "not_started" | "draft" | "submitted" | "scored";
export type CorroborationStatus = "pending" | "confirmed" | "adjusted";

export type Database = {
    __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string;
          name: string;
          status: TenantStatus;
          subscription_plan: string | null;
          seat_limit: number | null;
          billing_cycle: string | null;
          industry_template_id: string | null;
          framework_version_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          status?: TenantStatus;
          subscription_plan?: string | null;
          seat_limit?: number | null;
          billing_cycle?: string | null;
          industry_template_id?: string | null;
          framework_version_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tenants"]["Insert"]>;
      };
      users: {
        Row: {
          id: string;
          tenant_id: string | null;
          email: string;
          full_name: string | null;
          role: UserRole;
          manager_id: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          tenant_id?: string | null;
          email: string;
          full_name?: string | null;
          role: UserRole;
          manager_id?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
      };
      framework_versions: {
        Row: {
          id: string;
          version_number: string;
          status: FrameworkStatus;
          published_at: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          version_number: string;
          status?: FrameworkStatus;
          published_at?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["framework_versions"]["Insert"]>;
      };
      levels: {
        Row: {
          id: string;
          framework_version_id: string;
          level_number: number;
          name: string;
          description: string | null;
        };
        Insert: {
          id?: string;
          framework_version_id: string;
          level_number: number;
          name: string;
          description?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["levels"]["Insert"]>;
      };
      skill_categories: {
        Row: {
          id: string;
          framework_version_id: string;
          name: string;
          sort_order: number;
        };
        Insert: {
          id?: string;
          framework_version_id: string;
          name: string;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["skill_categories"]["Insert"]>;
      };
      skills: {
        Row: {
          id: string;
          framework_version_id: string;
          category_id: string | null;
          name: string;
          description: string | null;
          type: SkillType;
          min_level: number;
          max_level: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          framework_version_id: string;
          category_id?: string | null;
          name: string;
          description?: string | null;
          type?: SkillType;
          min_level?: number;
          max_level?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["skills"]["Insert"]>;
      };
      skill_levels: {
        Row: {
          id: string;
          skill_id: string;
          level_id: string;
          description: string | null;
        };
        Insert: {
          id?: string;
          skill_id: string;
          level_id: string;
          description?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["skill_levels"]["Insert"]>;
      };
      indicators: {
        Row: {
          id: string;
          skill_level_id: string;
          statement: string;
          sort_order: number;
        };
        Insert: {
          id?: string;
          skill_level_id: string;
          statement: string;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["indicators"]["Insert"]>;
      };
      evidence_prompts: {
        Row: {
          id: string;
          skill_level_id: string;
          prompt_text: string;
          sort_order: number;
        };
        Insert: {
          id?: string;
          skill_level_id: string;
          prompt_text: string;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["evidence_prompts"]["Insert"]>;
      };
      industry_templates: {
        Row: {
          id: string;
          framework_version_id: string;
          name: string;
          description: string | null;
        };
        Insert: {
          id?: string;
          framework_version_id: string;
          name: string;
          description?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["industry_templates"]["Insert"]>;
      };
      industry_template_skills: {
        Row: {
          id: string;
          industry_template_id: string;
          skill_id: string;
          weighting: number | null;
        };
        Insert: {
          id?: string;
          industry_template_id: string;
          skill_id: string;
          weighting?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["industry_template_skills"]["Insert"]>;
      };
      tenant_skills: {
        Row: {
          id: string;
          tenant_id: string;
          skill_id: string;
          included: boolean;
          weighting: number | null;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          skill_id: string;
          included?: boolean;
          weighting?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["tenant_skills"]["Insert"]>;
      };
      role_profiles: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          description: string | null;
          status: RoleProfileStatus;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          name: string;
          description?: string | null;
          status?: RoleProfileStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["role_profiles"]["Insert"]>;
      };
      role_profile_skills: {
        Row: {
          id: string;
          role_profile_id: string;
          skill_id: string;
          target_level_id: string;
        };
        Insert: {
          id?: string;
          role_profile_id: string;
          skill_id: string;
          target_level_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["role_profile_skills"]["Insert"]>;
      };
      career_paths: {
        Row: {
          id: string;
          tenant_id: string;
          from_role_profile_id: string;
          to_role_profile_id: string;
          status: RoleProfileStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          from_role_profile_id: string;
          to_role_profile_id: string;
          status?: RoleProfileStatus;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["career_paths"]["Insert"]>;
      };
      assessment_campaigns: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          scope: CampaignScope;
          requires_corroboration: boolean;
          start_date: string | null;
          deadline: string | null;
          status: CampaignStatus;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          name: string;
          scope?: CampaignScope;
          requires_corroboration?: boolean;
          start_date?: string | null;
          deadline?: string | null;
          status?: CampaignStatus;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["assessment_campaigns"]["Insert"]>;
      };
      campaign_skills: {
        Row: { id: string; campaign_id: string; skill_id: string };
        Insert: { id?: string; campaign_id: string; skill_id: string };
        Update: Partial<Database["public"]["Tables"]["campaign_skills"]["Insert"]>;
      };
      campaign_participants: {
        Row: { id: string; campaign_id: string; user_id: string; status: string };
        Insert: { id?: string; campaign_id: string; user_id: string; status?: string };
        Update: Partial<Database["public"]["Tables"]["campaign_participants"]["Insert"]>;
      };
      assessments: {
        Row: {
          id: string;
          campaign_id: string;
          user_id: string;
          skill_id: string;
          claimed_level_id: string | null;
          status: AssessmentStatus;
          submitted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          campaign_id: string;
          user_id: string;
          skill_id: string;
          claimed_level_id?: string | null;
          status?: AssessmentStatus;
          submitted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["assessments"]["Insert"]>;
      };
      assessment_evidence: {
        Row: {
          id: string;
          assessment_id: string;
          evidence_prompt_id: string;
          response_text: string | null;
          attachment_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          evidence_prompt_id: string;
          response_text?: string | null;
          attachment_url?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["assessment_evidence"]["Insert"]>;
      };
      corroborations: {
        Row: {
          id: string;
          assessment_id: string;
          corroborator_id: string;
          confirmed_level_id: string | null;
          justification: string | null;
          status: CorroborationStatus;
          submitted_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          corroborator_id: string;
          confirmed_level_id?: string | null;
          justification?: string | null;
          status?: CorroborationStatus;
          submitted_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["corroborations"]["Insert"]>;
      };
      assessed_levels: {
        Row: {
          id: string;
          user_id: string;
          skill_id: string;
          level_id: string;
          framework_version_id: string;
          campaign_id: string | null;
          assessment_id: string | null;
          locked_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          skill_id: string;
          level_id: string;
          framework_version_id: string;
          campaign_id?: string | null;
          assessment_id?: string | null;
          locked_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["assessed_levels"]["Insert"]>;
      };
      learning_resources: {
        Row: {
          id: string;
          tenant_id: string | null;
          name: string;
          url: string | null;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id?: string | null;
          name: string;
          url?: string | null;
          description?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["learning_resources"]["Insert"]>;
      };
      learning_resource_mappings: {
        Row: {
          id: string;
          learning_resource_id: string;
          skill_id: string;
          level_id: string | null;
        };
        Insert: {
          id?: string;
          learning_resource_id: string;
          skill_id: string;
          level_id?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["learning_resource_mappings"]["Insert"]>;
      };
      audit_logs: {
        Row: {
          id: string;
          actor_id: string | null;
          tenant_id: string | null;
          action: string;
          target_type: string | null;
          target_id: string | null;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          tenant_id?: string | null;
          action: string;
          target_type?: string | null;
          target_id?: string | null;
          metadata?: Json | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      tenant_status: TenantStatus;
      framework_status: FrameworkStatus;
      skill_type: SkillType;
      role_profile_status: RoleProfileStatus;
      campaign_scope: CampaignScope;
      campaign_status: CampaignStatus;
      assessment_status: AssessmentStatus;
      corroboration_status: CorroborationStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};