// src/app/profile.tsx
import { AppIcon } from "@/components/icon-label";
import LoadingOverlay from "@/components/loading-overlay";
import { SkeletonBlock } from "@/components/skeleton";
import { useTasks } from "@/context/task-context";
import { AppTheme, useAppTheme } from "@/context/theme-context";
import { useUser } from "@/context/user-context";
import { authService } from "@/services/authService";
import { Colors, Radius, S } from "@/styles/shared";
import { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

function Icon({
  fa,
  emoji,
  size = 18,
  color = Colors.primary,
}: {
  fa: string;
  emoji: string;
  size?: number;
  color?: string;
}) {
  void emoji;
  return <AppIcon name={fa} size={size} color={color} />;
}

function ProfileSkeleton({ theme }: { theme: AppTheme }) {
  return (
    <View>
      <SkeletonBlock
        width={130}
        height={24}
        borderRadius={6}
        style={{ marginBottom: 6 }}
      />
      <SkeletonBlock
        width={230}
        height={14}
        borderRadius={4}
        style={{ marginBottom: 16 }}
      />

      <View
        style={[
          styles.profileCard,
          { backgroundColor: theme.cardBg, borderColor: theme.borderLight },
        ]}
      >
        <SkeletonBlock
          width={64}
          height={64}
          borderRadius={32}
          style={{ marginRight: 14 }}
        />
        <View style={{ flex: 1, gap: 8 }}>
          <SkeletonBlock width="60%" height={18} borderRadius={6} />
          <SkeletonBlock width="80%" height={13} borderRadius={4} />
          <SkeletonBlock
            width={92}
            height={28}
            borderRadius={Radius.sm}
            style={{ marginTop: 4 }}
          />
        </View>
      </View>

      <SkeletonBlock
        width={110}
        height={16}
        borderRadius={6}
        style={{ marginBottom: 12 }}
      />
      <View
        style={[
          S.card,
          {
            backgroundColor: theme.cardBg,
            borderColor: theme.borderLight,
            marginBottom: 20,
          },
        ]}
      >
        <View style={styles.appearanceRow}>
          <SkeletonBlock width={140} height={16} borderRadius={6} />
          <SkeletonBlock width={46} height={24} borderRadius={12} />
        </View>
      </View>

      <SkeletonBlock
        width={80}
        height={16}
        borderRadius={6}
        style={{ marginBottom: 12 }}
      />
      <View
        style={[
          S.card,
          { backgroundColor: theme.cardBg, borderColor: theme.borderLight },
        ]}
      >
        <View style={styles.logoutRow}>
          <SkeletonBlock width={110} height={16} borderRadius={6} />
        </View>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const userContext = useUser() as any;
  const { user, setUser, signOut } = userContext;
  const taskContext = useTasks() as any;
  const { classes = [] } = taskContext;
  void classes;

  const { isDarkMode, setIsDarkMode, theme } = useAppTheme();

  const [isPageLoading, setIsPageLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  const isLoading = Boolean(
    userContext?.isLoading ??
    userContext?.loading ??
    taskContext?.isLoading ??
    taskContext?.loading ??
    isPageLoading,
  );

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || "");
  const [emailInput, setEmailInput] = useState(user?.email || "");
  const [isSaving, setIsSaving] = useState(false);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleSaveProfile = async () => {
    if (!nameInput.trim() || !user) return;
    setIsSaving(true);
    try {
      const name = nameInput.trim();
      await authService.updateProfile(user.id, { name });
      setUser({ ...user, name });
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update profile", error);
      Alert.alert("Error", "Could not save profile changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoutPress = () => {
    setShowLogoutModal(true);
  };

  const executeLogout = async () => {
    setShowLogoutModal(false);
    setIsLoggingOut(true);
    try {
      await signOut();
    } catch (error) {
      console.error("Error logging out:", error);
      setIsLoggingOut(false);
    }
  };

  if (!user && !isLoading) return null;

  return (
    <View style={[S.screen, { backgroundColor: theme.pageBg }]}>
      <ScrollView contentContainerStyle={S.scroll}>
        <View
          style={[
            styles.instaHeader,
            { backgroundColor: theme.cardBg, borderColor: theme.borderLight },
          ]}
        >
          <View style={styles.instaBrandGroup}>
            <View
              style={[
                styles.instaIconContainer,
                { backgroundColor: theme.primaryLight },
              ]}
            >
              <Icon
                fa="fa-graduation-cap"
                emoji="🎓"
                size={18}
                color={theme.primary}
              />
            </View>
            <Text style={[styles.instaAppName, { color: theme.textPrimary }]}>
              Assignment Tracker
            </Text>
          </View>
        </View>

        {isLoading || !user ? (
          <ProfileSkeleton theme={theme} />
        ) : (
          <>
            <Text style={[S.pageTitle, { color: theme.textPrimary }]}>
              My Profile
            </Text>
            <Text
              style={[
                S.pageSubtitle,
                { marginBottom: 16, color: theme.textSecondary },
              ]}
            >
              View and manage your account information.
            </Text>

            <View
              style={[
                styles.profileCard,
                {
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderLight,
                },
              ]}
            >
              <View
                style={[
                  styles.avatarCircle,
                  { backgroundColor: theme.primaryLight },
                ]}
              >
                <Icon
                  fa="fa-circle-user"
                  emoji="👤"
                  size={32}
                  color={theme.primary}
                />
              </View>

              {!isEditing ? (
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.userName, { color: theme.textPrimary }]}
                    numberOfLines={1}
                  >
                    {user.name || "User"}
                  </Text>
                  <Text
                    style={[styles.userEmail, { color: theme.textSecondary }]}
                    numberOfLines={1}
                  >
                    {user.email}
                  </Text>

                  <TouchableOpacity
                    style={[
                      styles.editBtn,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.borderLight,
                      },
                    ]}
                    onPress={() => {
                      setNameInput(user.name || "");
                      setEmailInput(user.email || "");
                      setIsEditing(true);
                    }}
                  >
                    <Icon
                      fa="fa-pen"
                      emoji="✏️"
                      size={12}
                      color={theme.primary}
                    />
                    <Text
                      style={[styles.editBtnText, { color: theme.primary }]}
                    >
                      {" "}
                      Edit Profile
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ flex: 1, gap: 8 }}>
                  <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                    Display Name
                  </Text>
                  <TextInput
                    style={[
                      S.input,
                      {
                        backgroundColor: theme.inputBg,
                        color: theme.textPrimary,
                        borderColor: theme.borderLight,
                      },
                    ]}
                    value={nameInput}
                    onChangeText={setNameInput}
                    placeholder="Full Name"
                    placeholderTextColor={theme.textSecondary}
                  />

                  <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                    Email / Username
                  </Text>
                  <TextInput
                    style={[
                      S.input,
                      {
                        backgroundColor: theme.inputBg,
                        color: theme.textPrimary,
                        borderColor: theme.borderLight,
                        opacity: 0.75,
                      },
                    ]}
                    value={emailInput}
                    onChangeText={setEmailInput}
                    placeholder="Email Address"
                    placeholderTextColor={theme.textSecondary}
                    editable={false}
                  />

                  <View style={[S.row, { gap: 8, marginTop: 6 }]}>
                    <TouchableOpacity
                      style={[S.btnPrimary, { backgroundColor: theme.primary }]}
                      onPress={handleSaveProfile}
                    >
                      <Text style={S.btnPrimaryText}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        S.btnCancel,
                        {
                          backgroundColor: theme.inputBg,
                          borderRadius: Radius.sm,
                        },
                      ]}
                      onPress={() => setIsEditing(false)}
                    >
                      <Text
                        style={[
                          S.btnCancelText,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Cancel
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* ── Appearance section (Sun / Moon Toggle) ── */}
            <Text style={[S.sectionHeaderFirst, { color: theme.textPrimary }]}>
              Appearance
            </Text>
            <View
              style={[
                S.card,
                {
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderLight,
                  marginBottom: 20,
                },
              ]}
            >
              <View style={styles.appearanceRow}>
                <View style={styles.appearanceLeft}>
                  <View
                    style={[
                      styles.modeIconBadge,
                      {
                        backgroundColor: isDarkMode ? "#312e81" : "#fef3c7",
                      },
                    ]}
                  >
                    <Icon
                      fa={isDarkMode ? "fa-moon" : "fa-sun"}
                      emoji=""
                      size={16}
                      color={isDarkMode ? "#a5b4fc" : "#d97706"}
                    />
                  </View>
                  <View>
                    <Text
                      style={[styles.modeTitle, { color: theme.textPrimary }]}
                    >
                      {isDarkMode ? "Dark Mode" : "Light Mode"}
                    </Text>
                    <Text
                      style={[
                        styles.modeSubtitle,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {isDarkMode
                        ? "Dark theme active across app"
                        : "Light theme active across app"}
                    </Text>
                  </View>
                </View>

                <View style={styles.switchGroup}>
                  <Icon
                    fa="fa-sun"
                    emoji=""
                    size={15}
                    color={!isDarkMode ? "#d97706" : theme.textSecondary}
                  />
                  <Switch
                    value={isDarkMode}
                    onValueChange={setIsDarkMode}
                    trackColor={{
                      false: theme.borderLight,
                      true: theme.primary,
                    }}
                    thumbColor="#ffffff"
                  />
                  <Icon
                    fa="fa-moon"
                    emoji=""
                    size={15}
                    color={isDarkMode ? "#818cf8" : theme.textSecondary}
                  />
                </View>
              </View>
            </View>

            <Text style={[S.sectionHeaderFirst, { color: theme.textPrimary }]}>
              Account
            </Text>
            <View
              style={[
                S.card,
                {
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderLight,
                },
              ]}
            >
              <TouchableOpacity
                style={styles.logoutRow}
                onPress={handleLogoutPress}
                activeOpacity={0.7}
              >
                <Icon
                  fa="fa-right-from-bracket"
                  emoji="🚪"
                  size={16}
                  color={theme.danger}
                />
                <Text style={[styles.logoutText, { color: theme.danger }]}>
                  {" "}
                  Log Out
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>

      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.borderLight,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
              Log Out
            </Text>
            <Text style={[styles.modalMessage, { color: theme.textSecondary }]}>
              Are you sure you want to log out of your account?
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  styles.modalCancelBtn,
                  { backgroundColor: theme.inputBg },
                ]}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text
                  style={[
                    styles.modalCancelText,
                    { color: theme.textSecondary },
                  ]}
                >
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  styles.modalLogoutBtn,
                  { backgroundColor: theme.danger },
                ]}
                onPress={executeLogout}
              >
                <Text style={styles.modalLogoutText}>Log Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <LoadingOverlay visible={isSaving} message="Saving profile…" />
      <LoadingOverlay visible={isLoggingOut} message="Logging out…" />
    </View>
  );
}

const styles = StyleSheet.create({
  instaHeader: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  instaBrandGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  instaIconContainer: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  instaAppName: {
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 0.5,
    color: Colors.textPrimary,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.textPrimary,
  },
  userEmail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
    marginBottom: 8,
  },
  editBtn: {
    flexDirection: "row",
    alignSelf: "flex-start",
    alignItems: "center",
    backgroundColor: Colors.inputBg,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  editBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary,
  },
  appearanceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    gap: 12,
  },
  appearanceLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  modeIconBadge: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  modeTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  modeSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  switchGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  logoutRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    justifyContent: "center",
  },
  logoutText: {
    fontSize: 15,
    fontWeight: "bold",
    color: Colors.danger,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: 24,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  modalBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: Radius.sm,
    minWidth: 90,
    alignItems: "center",
  },
  modalCancelBtn: {
    backgroundColor: Colors.inputBg,
  },
  modalCancelText: {
    color: Colors.textSecondary,
    fontWeight: "600",
    fontSize: 15,
  },
  modalLogoutBtn: {
    backgroundColor: Colors.danger,
  },
  modalLogoutText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
});
