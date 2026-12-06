// src/app/classes.tsx
import { AppIcon, IconLabel } from "@/components/icon-label";
import LoadingOverlay from "@/components/loading-overlay";
import { SkeletonBlock } from "@/components/skeleton";
import { ClassOption, useTasks } from "@/context/task-context";
import { AppTheme, useAppTheme } from "@/context/theme-context";
import { Colors, Radius, S } from "@/styles/shared";
import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const COLOR_OPTIONS = [
  "#2563eb",
  "#16a34a",
  "#dc2626",
  "#9333ea",
  "#ca8a04",
  "#0891b2",
];
const ICON_OPTIONS = [
  "fa-bookmark",
  "fa-clipboard-list",
  "fa-list",
  "fa-square",
  "fa-graduation-cap",
  "fa-hourglass-half",
  "fa-circle-check",
  "fa-box-archive",
];

// ── Icon helper ─────────────────────────────────────────────────
function FaIcon({
  fa,
  emoji,
  size = 16,
  color,
}: {
  fa: string;
  emoji: string;
  size?: number;
  color?: string;
}) {
  const { theme } = useAppTheme();
  void emoji;
  return <AppIcon name={fa} size={size} color={color ?? theme.textPrimary} />;
}

// ── Skeleton for Classes Screen ─────────────────────────────────
function ClassesSkeleton({ theme }: { theme: AppTheme }) {
  return (
    <View>
      {/* Title & Subtitle Skeleton */}
      <View style={[S.row, { marginBottom: 6, gap: 8 }]}>
        <SkeletonBlock width={20} height={20} borderRadius={6} />
        <SkeletonBlock width={190} height={24} borderRadius={6} />
      </View>
      <SkeletonBlock
        width={220}
        height={14}
        borderRadius={4}
        style={{ marginBottom: 16 }}
      />

      {/* Active Classes Section Skeleton */}
      <View style={[S.row, { marginBottom: 12, gap: 8 }]}>
        <SkeletonBlock width={14} height={14} borderRadius={4} />
        <SkeletonBlock width={135} height={16} borderRadius={6} />
      </View>

      {[0, 1, 2].map((item) => (
        <View
          key={item}
          style={[
            styles.classCard,
            { backgroundColor: theme.cardBg, borderColor: theme.borderLight },
          ]}
        >
          <SkeletonBlock
            width={44}
            height={44}
            borderRadius={22}
            style={{ marginRight: 12 }}
          />
          <View style={{ flex: 1, gap: 6 }}>
            <SkeletonBlock width="65%" height={15} borderRadius={4} />
            <SkeletonBlock width="48%" height={12} borderRadius={4} />
            <SkeletonBlock width="35%" height={11} borderRadius={4} />
          </View>
          <SkeletonBlock width={12} height={12} borderRadius={4} />
        </View>
      ))}

      {/* Archived Classes Section Skeleton */}
      <View style={[S.row, { marginBottom: 12, marginTop: 24, gap: 8 }]}>
        <SkeletonBlock width={14} height={14} borderRadius={4} />
        <SkeletonBlock width={145} height={16} borderRadius={6} />
      </View>

      {[0, 1].map((item) => (
        <View
          key={item}
          style={[
            styles.classCard,
            styles.archivedCard,
            {
              backgroundColor: theme.pageBg,
              borderColor: theme.borderLight,
              borderLeftColor: theme.textMuted,
              opacity: 0.7,
            },
          ]}
        >
          <SkeletonBlock
            width={44}
            height={44}
            borderRadius={22}
            style={{ marginRight: 12 }}
          />
          <View style={{ flex: 1, gap: 6 }}>
            <SkeletonBlock width="60%" height={15} borderRadius={4} />
            <SkeletonBlock width="42%" height={12} borderRadius={4} />
            <SkeletonBlock width="30%" height={11} borderRadius={4} />
          </View>
          <SkeletonBlock width={12} height={12} borderRadius={4} />
        </View>
      ))}
    </View>
  );
}

export default function ClassesScreen() {
  const { theme } = useAppTheme();

  const taskContext = useTasks() as any;
  const {
    classes = [],
    addClass,
    updateClass,
    archiveClass,
    deleteClass,
  } = taskContext;

  // ── Page skeleton loading state ───────────────────────────────
  const [isPageLoading, setIsPageLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  const isLoading = Boolean(
    taskContext?.isLoading ?? taskContext?.loading ?? isPageLoading,
  );

  const activeClasses: ClassOption[] = classes.filter(
    (c: ClassOption) => !c.isArchived,
  );
  const archivedClasses: ClassOption[] = classes.filter(
    (c: ClassOption) => c.isArchived,
  );

  const [isSaving, setIsSaving] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassOption | null>(null);

  const [className, setClassName] = useState("");
  const [instructor, setInstructor] = useState("");
  const [room, setRoom] = useState("");
  const [selectedColor, setSelectedColor] = useState("#2563eb");
  const [selectedIcon, setSelectedIcon] = useState("fa-bookmark");

  // ── Confirmation Modal State ──────────────────────────────────
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    title: "",
    message: "",
    type: "save" as "save" | "archive" | "delete" | "error",
    onConfirm: () => {},
  });

  const openAddModal = () => {
    setEditingClass(null);
    setClassName("");
    setInstructor("");
    setRoom("");
    setSelectedColor("#2563eb");
    setSelectedIcon("fa-bookmark");
    setModalVisible(true);
  };

  const openEditModal = (item: ClassOption) => {
    setEditingClass(item);
    setClassName(item.name);
    setInstructor(item.instructor);
    setRoom(item.room || "");
    setSelectedColor(item.color || "#2563eb");
    setSelectedIcon(item.icon || "fa-bookmark");
    setModalVisible(true);
  };

  const promptSaveClass = () => {
    if (!className.trim() || !instructor.trim()) {
      setConfirmConfig({
        title: "Missing Fields",
        message:
          "Please fill in both the class name and instructor before saving.",
        type: "error",
        onConfirm: () => setConfirmModalVisible(false),
      });
      setConfirmModalVisible(true);
      return;
    }

    setConfirmConfig({
      title: editingClass ? "Save Changes" : "Add New Subject",
      message: editingClass
        ? "Are you sure you want to save the changes made to this class?"
        : "Are you sure you want to add this new class to your schedule?",
      type: "save",
      onConfirm: () => {
        setConfirmModalVisible(false);
        setIsSaving(true);
        setTimeout(() => {
          if (editingClass) {
            updateClass({
              ...editingClass,
              name: className,
              instructor,
              room,
              color: selectedColor,
              icon: selectedIcon,
            });
          } else {
            addClass({
              name: className,
              instructor,
              room: room || "TBA",
              color: selectedColor,
              icon: selectedIcon,
            });
          }
          setModalVisible(false);
          setIsSaving(false);
        }, 400);
      },
    });
    setConfirmModalVisible(true);
  };

  const promptArchiveClass = () => {
    if (!editingClass) return;
    const isArchived = editingClass.isArchived;

    setConfirmConfig({
      title: isArchived ? "Restore Class" : "Archive Class",
      message: isArchived
        ? "Are you sure you want to restore this class back to active status?"
        : "Are you sure you want to archive this class?",
      type: "archive",
      onConfirm: () => {
        setConfirmModalVisible(false);
        archiveClass(editingClass.id);
        setModalVisible(false);
      },
    });
    setConfirmModalVisible(true);
  };

  const promptDeleteClass = () => {
    if (!editingClass) return;

    setConfirmConfig({
      title: "Delete Class",
      message:
        "Are you sure you want to permanently delete this class? This action cannot be undone.",
      type: "delete",
      onConfirm: () => {
        setConfirmModalVisible(false);
        deleteClass(editingClass.id);
        setModalVisible(false);
      },
    });
    setConfirmModalVisible(true);
  };

  return (
    <View style={[S.screen, { backgroundColor: theme.pageBg }]}>
      <ScrollView contentContainerStyle={S.scroll}>
        {/* ── 1. Clean Instagram-Style App Header ── */}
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
              <FaIcon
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

        {isLoading ? (
          <ClassesSkeleton theme={theme} />
        ) : (
          <>
            {/* ── 2. Classes Header ── */}
            <View style={[S.row, { marginBottom: 4, gap: 8 }]}>
              <FaIcon
                fa="fa-graduation-cap"
                emoji="🎓"
                size={20}
                color={theme.primary}
              />
              <Text style={[S.pageTitle, { color: theme.textPrimary }]}>
                Classes & Subjects
              </Text>
            </View>
            <Text
              style={[
                S.pageSubtitle,
                { marginBottom: 16, color: theme.textSecondary },
              ]}
            >
              Manage and view your enrolled classes.
            </Text>

            {/* ── Active classes ── */}
            <View style={[S.row, { marginBottom: 12, gap: 6 }]}>
              <FaIcon
                fa="fa-bookmark"
                emoji="🔖"
                size={14}
                color={theme.primary}
              />
              <Text
                style={[
                  S.sectionHeaderFirst,
                  { margin: 0, color: theme.textPrimary },
                ]}
              >
                Active Classes ({activeClasses.length})
              </Text>
            </View>

            {activeClasses.length === 0 ? (
              <Text style={[S.emptyText, { color: theme.textSecondary }]}>
                No active classes found.
              </Text>
            ) : (
              activeClasses.map((item: any) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.classCard,
                    {
                      backgroundColor: theme.cardBg,
                      borderColor: theme.borderLight,
                      borderLeftColor: item.color || theme.primary,
                    },
                  ]}
                  onPress={() => openEditModal(item)}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.classIconCircle,
                      {
                        backgroundColor: (item.color || theme.primary) + "20",
                      },
                    ]}
                  >
                    <AppIcon
                      name={item.icon || "fa-bookmark"}
                      size={20}
                      color={item.color || theme.primary}
                    />
                  </View>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text
                      style={[styles.className, { color: theme.textPrimary }]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={[
                        styles.classInstructor,
                        { color: theme.textMedium },
                      ]}
                      numberOfLines={1}
                    >
                      <FaIcon
                        fa="fa-chalkboard-user"
                        emoji="👨‍🏫"
                        size={11}
                        color={theme.textMedium}
                      />{" "}
                      {item.instructor}
                    </Text>
                    <Text
                      style={[styles.classRoom, { color: theme.textSecondary }]}
                      numberOfLines={1}
                    >
                      <FaIcon
                        fa="fa-location-dot"
                        emoji="📍"
                        size={11}
                        color={theme.textSecondary}
                      />{" "}
                      {item.room || "TBA"}
                    </Text>
                  </View>
                  <FaIcon
                    fa="fa-chevron-right"
                    emoji="›"
                    size={14}
                    color={theme.textMuted}
                  />
                </TouchableOpacity>
              ))
            )}

            {/* ── Archived classes ── */}
            <View style={[S.row, { marginBottom: 12, marginTop: 24, gap: 6 }]}>
              <FaIcon
                fa="fa-box-archive"
                emoji="📦"
                size={14}
                color={theme.textSecondary}
              />
              <Text
                style={[
                  S.sectionHeaderFirst,
                  { margin: 0, color: theme.textSecondary },
                ]}
              >
                Archived Classes ({archivedClasses.length})
              </Text>
            </View>

            {archivedClasses.length === 0 ? (
              <Text style={[S.emptyText, { color: theme.textSecondary }]}>
                No archived classes.
              </Text>
            ) : (
              archivedClasses.map((item: any) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.classCard,
                    styles.archivedCard,
                    {
                      backgroundColor: theme.pageBg,
                      borderColor: theme.borderLight,
                      borderLeftColor: theme.textMuted,
                    },
                  ]}
                  onPress={() => openEditModal(item)}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.classIconCircle,
                      { backgroundColor: theme.inputBg },
                    ]}
                  >
                    <AppIcon
                      name={item.icon || "fa-box-archive"}
                      size={20}
                      color={theme.textSecondary}
                    />
                  </View>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text
                      style={[styles.className, { color: theme.textSecondary }]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={[
                        styles.classInstructor,
                        { color: theme.textMedium },
                      ]}
                      numberOfLines={1}
                    >
                      {item.instructor}
                    </Text>
                    <Text
                      style={[styles.classRoom, { color: theme.textSecondary }]}
                      numberOfLines={1}
                    >
                      {item.room || "TBA"}
                    </Text>
                  </View>
                  <FaIcon
                    fa="fa-chevron-right"
                    emoji="›"
                    size={14}
                    color={theme.textMuted}
                  />
                </TouchableOpacity>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* ── FAB ── */}
      <TouchableOpacity
        style={[S.fab, { backgroundColor: theme.primary }]}
        onPress={openAddModal}
        activeOpacity={0.85}
      >
        <IconLabel name="fa-plus" label="Add" size={19} color="#fff" />
      </TouchableOpacity>

      {/* ── Loading overlay ── */}
      <LoadingOverlay visible={isSaving} message="Saving…" />

      {/* ══ Modal: Add / Edit Class ══ */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={S.modalOverlay}>
          <View
            style={[
              S.modalCard,
              {
                maxHeight: "92%",
                backgroundColor: theme.cardBg,
                borderColor: theme.borderLight,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={[S.modalTitle, { color: theme.textPrimary }]}>
              {editingClass ? "Edit Subject / Class" : "Add New Subject"}
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                Subject / Class Name *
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
                placeholder="e.g. Quantitative Research"
                value={className}
                onChangeText={setClassName}
                placeholderTextColor={theme.textMuted}
              />

              <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                Instructor Name *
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
                placeholder="e.g. Ed Neil Maratas"
                value={instructor}
                onChangeText={setInstructor}
                placeholderTextColor={theme.textMuted}
              />

              <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                Room / Location (Optional)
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
                placeholder="e.g. Room 302 or Online"
                value={room}
                onChangeText={setRoom}
                placeholderTextColor={theme.textMuted}
              />

              {/* Color picker */}
              <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                Theme Color
              </Text>
              <View style={styles.pickerRow}>
                {COLOR_OPTIONS.map((color) => (
                  <Pressable
                    key={color}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: color },
                      selectedColor === color && [
                        styles.selectedColorCircle,
                        { borderColor: theme.textPrimary },
                      ],
                    ]}
                    onPress={() => setSelectedColor(color)}
                  />
                ))}
              </View>

              {/* Icon picker */}
              <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                Icon
              </Text>
              <View style={styles.pickerRow}>
                {ICON_OPTIONS.map((icon) => (
                  <Pressable
                    key={icon}
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.borderLight,
                      },
                      selectedIcon === icon && [
                        styles.selectedIconBox,
                        {
                          backgroundColor: theme.primaryLight,
                          borderColor: theme.primary,
                        },
                      ],
                    ]}
                    onPress={() => setSelectedIcon(icon)}
                  >
                    <AppIcon name={icon} size={18} color={theme.primary} />
                  </Pressable>
                ))}
              </View>

              {/* Action buttons */}
              <View
                style={[S.rowSpaceBetween, { marginTop: 18, marginBottom: 8 }]}
              >
                {editingClass ? (
                  <View style={[S.row, { gap: 6 }]}>
                    <TouchableOpacity
                      style={[S.btnWarning, { backgroundColor: theme.warning }]}
                      onPress={promptArchiveClass}
                    >
                      <Text style={S.btnWhiteText}>
                        {editingClass.isArchived ? "Restore" : "Archive"}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[S.btnDanger, { backgroundColor: theme.danger }]}
                      onPress={promptDeleteClass}
                    >
                      <Text style={S.btnWhiteText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View />
                )}

                <View style={[S.row, { gap: 8 }]}>
                  <TouchableOpacity
                    style={[S.btnCancel, { backgroundColor: theme.inputBg }]}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text
                      style={[S.btnCancelText, { color: theme.textSecondary }]}
                    >
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[S.btnPrimary, { backgroundColor: theme.primary }]}
                    onPress={promptSaveClass}
                  >
                    <Text style={S.btnPrimaryText}>
                      {editingClass ? "Save" : "Add"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ══ Confirmation Modal Overlay (Stacked ABOVE Class Edit Modal) ══ */}
      <Modal
        visible={confirmModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.confirmModalOverlay}>
          <View
            style={[
              styles.confirmCard,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.borderLight,
              },
            ]}
          >
            <Text style={[styles.confirmTitle, { color: theme.textPrimary }]}>
              {confirmConfig.title}
            </Text>
            <Text
              style={[styles.confirmMessage, { color: theme.textSecondary }]}
            >
              {confirmConfig.message}
            </Text>

            <View
              style={[
                S.row,
                { justifyContent: "flex-end", gap: 10, marginTop: 16 },
              ]}
            >
              {confirmConfig.type !== "error" && (
                <TouchableOpacity
                  style={[S.btnCancel, { backgroundColor: theme.inputBg }]}
                  onPress={() => setConfirmModalVisible(false)}
                >
                  <Text
                    style={[S.btnCancelText, { color: theme.textSecondary }]}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  confirmConfig.type === "delete" ? S.btnDanger : S.btnPrimary,
                  {
                    backgroundColor:
                      confirmConfig.type === "delete"
                        ? theme.danger
                        : theme.primary,
                  },
                ]}
                onPress={confirmConfig.onConfirm}
              >
                <Text style={S.btnWhiteText}>
                  {confirmConfig.type === "delete"
                    ? "Confirm"
                    : confirmConfig.type === "error"
                      ? "Got it"
                      : "Save"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  classCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderLeftWidth: 5,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  archivedCard: {
    backgroundColor: Colors.pageBg,
    borderLeftColor: Colors.textMuted,
    opacity: 0.8,
  },
  classIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  className: {
    fontSize: 15,
    fontWeight: "bold",
    color: Colors.textPrimary,
  },
  classInstructor: {
    fontSize: 12,
    color: Colors.textMedium,
    marginTop: 3,
  },
  classRoom: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  pickerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginVertical: 6,
  },
  colorCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  selectedColorCircle: {
    borderWidth: 3,
    borderColor: Colors.textPrimary,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
    backgroundColor: Colors.inputBg,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  selectedIconBox: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  confirmModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    elevation: 20,
  },
  confirmCard: {
    width: "85%",
    maxWidth: 360,
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  confirmMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
});
