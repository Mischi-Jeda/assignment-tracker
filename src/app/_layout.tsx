// src/app/_layout.tsx
import { AppIcon, IconLabel } from "@/components/icon-label";
import { authFlags, supabase } from "@/lib/supabase";
import { Slot, usePathname, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { TaskProvider } from "../context/task-context";
import { ThemeProvider, useAppTheme } from "../context/theme-context";
import { UserProvider, useUser } from "../context/user-context";
import { Colors, Radius } from "../styles/shared";

const NAV_ITEMS = [
  { route: "/", label: "Home", faIcon: "fa-house" },
  { route: "/assignments", label: "Tasks", faIcon: "fa-clipboard-list" },
  { route: "/classes", label: "Classes", faIcon: "fa-graduation-cap" },
  { route: "/profile", label: "Profile", faIcon: "fa-circle-user" },
] as const;

function MainLayout() {
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State for our custom feedback modal
  const [feedbackModal, setFeedbackModal] = useState({
    visible: false,
    title: "",
    message: "",
    isError: false,
  });

  const router = useRouter();
  const pathname = usePathname();
  const { isLoggedIn, isLoadingSession } = useUser();
  const { theme } = useAppTheme();

  const formatUsernameToEmail = (username: string) => {
    const cleanUsername = username
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, "");
    return `${cleanUsername}@app.com`;
  };

  const showFeedback = (title: string, message: string, isError = false) => {
    setFeedbackModal({ visible: true, title, message, isError });
  };

  const handleAuth = async () => {
    const cleanUsername = usernameInput.trim();

    if (
      !cleanUsername ||
      !passwordInput ||
      (isSignUp && !confirmPasswordInput)
    ) {
      showFeedback("Missing Fields", "Please fill in all fields.", true);
      return;
    }

    if (isSignUp && passwordInput !== confirmPasswordInput) {
      showFeedback(
        "Passwords Do Not Match",
        "Please make sure both passwords are the same.",
        true,
      );
      return;
    }

    if (isSignUp && passwordInput.length < 6) {
      showFeedback(
        "Password Too Short",
        "Password must be at least 6 characters.",
        true,
      );
      return;
    }

    const generatedEmail = formatUsernameToEmail(cleanUsername);
    setIsSubmitting(true);

    try {
      if (isSignUp) {
        authFlags.signingUp = true;

        const { data: authData, error: authError } = await supabase.auth.signUp(
          {
            email: generatedEmail,
            password: passwordInput,
            options: {
              data: {
                username: cleanUsername,
                full_name: cleanUsername,
              },
            },
          },
        );
        if (authError) throw authError;

        if (authData.user) {
          const { error: profileError } = await supabase
            .from("profiles")
            .upsert([
              {
                id: authData.user.id,
                username: cleanUsername,
              },
            ]);
          if (profileError)
            console.error("Profile creation failed:", profileError);
        }

        // Sign out so the user goes to the login screen
        await supabase.auth.signOut();

        setIsSignUp(false);
        setPasswordInput("");
        setConfirmPasswordInput("");

        showFeedback(
          "Account Created",
          "Your account is ready! Please log in with your new credentials.",
          false,
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: generatedEmail,
          password: passwordInput,
        });
        if (error) throw error;
        // UserProvider automatically handles the redirect on login success
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      showFeedback(
        "Authentication Error",
        error.message || "Something went wrong.",
        true,
      );
    } finally {
      authFlags.signingUp = false;
      setIsSubmitting(false);
    }
  };

  if (isLoadingSession) {
    return (
      <View style={[styles.loginContainer, { backgroundColor: theme.pageBg }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!isLoggedIn) {
    return (
      <View style={[styles.loginContainer, { backgroundColor: theme.pageBg }]}>
        <View
          style={[
            styles.loginCard,
            {
              backgroundColor: theme.cardBg,
              borderColor: theme.borderLight,
              borderWidth: 1,
            },
          ]}
        >
          <View
            style={[
              styles.avatarContainer,
              { backgroundColor: theme.primaryLight },
            ]}
          >
            <AppIcon name="fa-graduation-cap" size={28} color={theme.primary} />
          </View>

          <Text style={[styles.loginTitle, { color: theme.textPrimary }]}>
            {isSignUp ? "Create Account" : "Assignment Tracker"}
          </Text>
          <Text style={[styles.loginSubtitle, { color: theme.textSecondary }]}>
            {isSignUp ? "Just a simple signup" : "simple log in"}
          </Text>

          <View style={{ marginBottom: 16 }}>
            <Text style={[styles.label, { color: theme.textPrimary }]}>
              Username
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.inputBg, color: theme.textPrimary },
              ]}
              value={usernameInput}
              onChangeText={setUsernameInput}
              placeholder="Enter unique username"
              placeholderTextColor={theme.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={{ marginBottom: 16 }}>
            <Text style={[styles.label, { color: theme.textPrimary }]}>
              Password
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.inputBg, color: theme.textPrimary },
              ]}
              value={passwordInput}
              onChangeText={setPasswordInput}
              secureTextEntry
              placeholder="Enter password"
              placeholderTextColor={theme.textMuted}
            />
          </View>

          {isSignUp && (
            <View style={{ marginBottom: 16 }}>
              <Text style={[styles.label, { color: theme.textPrimary }]}>
                Confirm Password
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: theme.inputBg, color: theme.textPrimary },
                ]}
                value={confirmPasswordInput}
                onChangeText={setConfirmPasswordInput}
                secureTextEntry
                placeholder="Confirm password"
                placeholderTextColor={theme.textMuted}
              />
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.primaryButton,
              { backgroundColor: theme.primary },
              isSubmitting && { opacity: 0.7 },
            ]}
            onPress={handleAuth}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>
                {isSignUp ? "Sign Up" : "Login"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={{ marginTop: 20, alignItems: "center" }}
            onPress={() => setIsSignUp(!isSignUp)}
          >
            <Text style={{ color: theme.primary, fontWeight: "600" }}>
              {isSignUp
                ? "Already have an account? Login"
                : "Don't have an account? Sign Up"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* CUSTOM FEEDBACK MODAL */}
        <Modal
          visible={feedbackModal.visible}
          transparent={true}
          animationType="fade"
          onRequestClose={() =>
            setFeedbackModal({ ...feedbackModal, visible: false })
          }
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderLight,
                  borderWidth: 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.modalTitle,
                  { color: theme.textPrimary },
                  feedbackModal.isError && { color: theme.danger },
                ]}
              >
                {feedbackModal.title}
              </Text>
              <Text
                style={[styles.modalMessage, { color: theme.textSecondary }]}
              >
                {feedbackModal.message}
              </Text>

              <TouchableOpacity
                style={[
                  styles.modalButton,
                  { backgroundColor: theme.primary },
                  feedbackModal.isError && { backgroundColor: theme.danger },
                ]}
                onPress={() =>
                  setFeedbackModal({ ...feedbackModal, visible: false })
                }
              >
                <Text style={styles.modalButtonText}>Got it</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.pageBg }]}>
      <View style={styles.content}>
        <Slot />
      </View>

      <View
        style={[
          styles.bottomNav,
          { backgroundColor: theme.navBg, borderTopColor: theme.navBorder },
        ]}
      >
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.route === "/"
              ? pathname === "/" || pathname === ""
              : pathname === item.route;

          return (
            <TouchableOpacity
              key={item.route}
              style={[
                styles.navItem,
                isActive && { backgroundColor: theme.navActive },
              ]}
              onPress={() => router.push(item.route)}
              activeOpacity={0.75}
            >
              <IconLabel
                name={item.faIcon}
                label={item.label}
                color={isActive ? theme.navActiveIcon : theme.navInactiveIcon}
                labelStyle={[
                  styles.navLabel,
                  {
                    color: isActive
                      ? theme.navActiveIcon
                      : theme.navInactiveIcon,
                  },
                  isActive && styles.navLabelActive,
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <UserProvider>
        <TaskProvider>
          <MainLayout />
        </TaskProvider>
      </UserProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    backgroundColor: Colors.pageBg,
  },
  content: {
    flex: 1,
  },
  bottomNav: {
    height: 68,
    backgroundColor: Colors.navBg,
    borderTopWidth: 1,
    borderTopColor: Colors.navBorder,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 4,
    paddingTop: 4,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    borderRadius: Radius.sm,
    marginHorizontal: 4,
  },
  navLabel: {
    fontSize: 10,
    fontWeight: "500",
    color: Colors.navInactiveIcon,
    marginTop: 1,
  },
  navLabelActive: {
    fontWeight: "700",
  },
  loginContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.pageBg,
    padding: 16,
  },
  loginCard: {
    width: "90%",
    maxWidth: 400,
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.xl,
    padding: 32,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  avatarContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 16,
  },
  loginTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.textPrimary,
    textAlign: "center",
  },
  loginSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.inputBg,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },

  // MODAL STYLES
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 340,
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
  modalButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: Radius.sm,
    alignItems: "center",
  },
  modalButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
});