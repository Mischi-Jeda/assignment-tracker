// src/app/index.tsx
import { AppIcon, IconLabel } from "@/components/icon-label";
import LoadingOverlay from "@/components/loading-overlay";
import { SkeletonBlock } from "@/components/skeleton";
import { ClassOption, Subtask, Task, useTasks } from "@/context/task-context";
import { AppTheme, useAppTheme } from "@/context/theme-context";
import { useUser } from "@/context/user-context";
import { Colors, Radius, S } from "@/styles/shared";
import { useEffect, useRef, useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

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

// ── Skeleton for Home Screen ────────────────────────────────────
function HomeSkeleton({ theme }: { theme: AppTheme }) {
  return (
    <View>
      {/* Welcome Card Skeleton */}
      <View
        style={[
          styles.welcomeCard,
          { backgroundColor: theme.cardBg, borderColor: theme.borderLight },
        ]}
      >
        <SkeletonBlock
          width="58%"
          height={22}
          borderRadius={6}
          style={{ marginBottom: 8 }}
        />
        <SkeletonBlock width="78%" height={14} borderRadius={4} />
      </View>

      {/* Summary Section Skeleton */}
      <SkeletonBlock
        width={95}
        height={16}
        borderRadius={6}
        style={{ marginBottom: 12 }}
      />
      <View style={styles.statsRow}>
        {[0, 1, 2, 3].map((item) => (
          <View
            key={item}
            style={[
              styles.statCard,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.borderLight,
              },
            ]}
          >
            <SkeletonBlock width={18} height={18} borderRadius={9} />
            <SkeletonBlock width={28} height={22} borderRadius={6} />
            <SkeletonBlock width="75%" height={11} borderRadius={4} />
          </View>
        ))}
      </View>

      {/* Incomplete Assignments Section Skeleton */}
      <SkeletonBlock
        width={185}
        height={16}
        borderRadius={6}
        style={{ marginTop: 24, marginBottom: 12 }}
      />
      <View
        style={[
          S.card,
          {
            marginBottom: 16,
            backgroundColor: theme.cardBg,
            borderColor: theme.borderLight,
          },
        ]}
      >
        <View style={[S.row, { marginBottom: 14, gap: 8 }]}>
          <SkeletonBlock width={16} height={16} borderRadius={4} />
          <SkeletonBlock width={150} height={16} borderRadius={6} />
        </View>

        {[0, 1, 2].map((item) => (
          <View
            key={item}
            style={[
              S.taskCard,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.borderLight,
                justifyContent: "space-between",
                alignItems: "center",
              },
            ]}
          >
            <View style={[S.row, { flex: 1, gap: 10 }]}>
              <SkeletonBlock width={18} height={18} borderRadius={4} />
              <View style={{ flex: 1, gap: 6 }}>
                <SkeletonBlock width="72%" height={15} borderRadius={4} />
                <SkeletonBlock width="45%" height={12} borderRadius={4} />
              </View>
            </View>
            <View style={{ alignItems: "flex-end", gap: 6 }}>
              <SkeletonBlock width={72} height={14} borderRadius={4} />
              <SkeletonBlock width={54} height={11} borderRadius={4} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const { isDarkMode, theme } = useAppTheme();

  const userContext = useUser() as any;
  const user = userContext?.user ?? { name: "" };
  const displayName = user.name ? user.name.split(" ")[0] : "User";

  const taskContext = useTasks() as any;
  const {
    tasks = [],
    classes = [],
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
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
    taskContext?.isLoading ??
    taskContext?.loading ??
    userContext?.isLoading ??
    userContext?.loading ??
    isPageLoading,
  );

  const activeClasses: ClassOption[] = classes.filter(
    (c: ClassOption) => !c.isArchived,
  );

  // ── Refs for native HTML date input triggers on web ─────────────
  const addDateInputRef = useRef<any>(null);
  const editDateInputRef = useRef<any>(null);

  // ── Local helper to toggle subtask status directly via updateTask ──
  const toggleSubtaskStatus = (taskId: string, subtaskId: string) => {
    const targetTask = tasks.find((t: Task) => t.id === taskId);
    if (!targetTask) return;

    const updatedSubtasks = targetTask.subtasks.map((sub: Subtask) =>
      sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub,
    );

    updateTask({
      ...targetTask,
      subtasks: updatedSubtasks,
    });
  };

  // ── Stats for Summary ───────────────────────────────────────────
  const incompleteCount = tasks.filter(
    (t: Task) => t.status === "incomplete",
  ).length;
  const completedCount = tasks.filter(
    (t: Task) => t.status === "completed",
  ).length;
  const archivedCount = tasks.filter(
    (t: Task) => t.status === "archived",
  ).length;

  // ── Loading state ─────────────────────────────────────────────
  const [isSaving, setIsSaving] = useState(false);

  // ── Confirmation Modal State ──────────────────────────────────
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    title: "",
    message: "",
    type: "save" as "save" | "delete" | "error",
    onConfirm: () => {},
  });

  // ── Add modal state ───────────────────────────────────────────
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [selectedClass, setSelectedClass] = useState<ClassOption>(
    activeClasses[0] || {
      id: "default",
      name: "General",
      instructor: "Self",
      icon: "fa-book",
    },
  );
  const [isClassDropdownOpen, setIsClassDropdownOpen] = useState(false);
  const [newDescription, setNewDescription] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [subtaskInput, setSubtaskInput] = useState("");
  const [modalSubtasks, setModalSubtasks] = useState<Subtask[]>([]);

  // ── Edit modal state ──────────────────────────────────────────
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editClassDropdownOpen, setEditClassDropdownOpen] = useState(false);
  const [editSubtaskInput, setEditSubtaskInput] = useState("");

  const getClassIcon = (subjectName: string) => {
    const found = classes.find((c: ClassOption) => c.name === subjectName);
    return found?.icon || "fa-bookmark";
  };

  const getObjectIcon = (cls: ClassOption | undefined) => {
    return cls?.icon || "fa-bookmark";
  };

  // ── Deadline Helpers (Late, Today, & Due This Week) ───────────
  const getTaskUrgency = (dateString: string) => {
    if (!dateString) return "normal";
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(dateString);
    due.setHours(0, 0, 0, 0);

    const diffDays = (due.getTime() - today.getTime()) / (1000 * 3600 * 24);

    if (diffDays < 0) return "late";
    if (diffDays === 0) return "today";
    if (diffDays > 0 && diffDays <= 7) return "dueSoon";
    return "normal";
  };

  const getUrgencyCardStyle = (
    urgency: "late" | "today" | "dueSoon" | "normal",
  ) => {
    if (urgency === "late" || urgency === "today") {
      return {
        borderLeftWidth: 4,
        borderLeftColor: theme.danger,
        backgroundColor: isDarkMode ? "#2a1215" : "#fff5f5",
      };
    }
    if (urgency === "dueSoon") {
      return {
        borderLeftWidth: 4,
        borderLeftColor: theme.warning,
        backgroundColor: isDarkMode ? "#2b210e" : "#fffbeb",
      };
    }
    return {
      backgroundColor: theme.cardBg,
      borderColor: theme.borderLight,
    };
  };

  const openAddModal = () => {
    if (activeClasses.length > 0) setSelectedClass(activeClasses[0]);
    setNewTitle("");
    setNewDescription("");
    setNewDueDate("");
    setModalSubtasks([]);
    setSubtaskInput("");
    setIsClassDropdownOpen(false);
    setAddModalVisible(true);
  };

  const handleAddSubtask = () => {
    if (!subtaskInput.trim()) return;
    setModalSubtasks([
      ...modalSubtasks,
      {
        id: Date.now().toString() + Math.random().toString(),
        title: subtaskInput.trim(),
        completed: false,
      },
    ]);
    setSubtaskInput("");
  };

  const handleToggleAddSubtask = (subtaskId: string) => {
    setModalSubtasks((prev) =>
      prev.map((sub) =>
        sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub,
      ),
    );
  };

  const handleRemoveSubtask = (id: string) =>
    setModalSubtasks((prev) => prev.filter((s) => s.id !== id));

  const handleSaveNewTask = () => {
    if (!newTitle.trim()) {
      setConfirmConfig({
        title: "Missing Task Name",
        message: "Please enter a task name before saving.",
        type: "error",
        onConfirm: () => setConfirmModalVisible(false),
      });
      setConfirmModalVisible(true);
      return;
    }

    setIsSaving(true);
    setTimeout(() => {
      addTask({
        title: newTitle,
        subject: selectedClass.name,
        instructor: selectedClass.instructor,
        description: newDescription,
        subtasks: modalSubtasks,
        dueDate: newDueDate || new Date().toISOString().split("T")[0],
      });
      setAddModalVisible(false);
      setIsSaving(false);
    }, 400);
  };

  const openTaskDetail = (task: Task) => {
    setEditingTask({ ...task });
    setEditClassDropdownOpen(false);
    setEditSubtaskInput("");
    setEditModalVisible(true);
  };

  const handleToggleSubtaskCompletion = (subtaskId: string) => {
    if (!editingTask) return;
    setEditingTask({
      ...editingTask,
      subtasks: editingTask.subtasks.map((s) =>
        s.id === subtaskId ? { ...s, completed: !s.completed } : s,
      ),
    });
  };

  const handleAddEditSubtask = () => {
    if (!editSubtaskInput.trim() || !editingTask) return;
    setEditingTask({
      ...editingTask,
      subtasks: [
        ...editingTask.subtasks,
        {
          id: Date.now().toString() + Math.random().toString(),
          title: editSubtaskInput.trim(),
          completed: false,
        },
      ],
    });
    setEditSubtaskInput("");
  };

  const handleRemoveEditSubtask = (subtaskId: string) => {
    if (!editingTask) return;
    setEditingTask({
      ...editingTask,
      subtasks: editingTask.subtasks.filter((s) => s.id !== subtaskId),
    });
  };

  const promptSaveEditedTask = () => {
    if (!editingTask) return;

    if (!editingTask.title.trim()) {
      setConfirmConfig({
        title: "Missing Task Name",
        message: "Please enter a task name before saving your changes.",
        type: "error",
        onConfirm: () => setConfirmModalVisible(false),
      });
      setConfirmModalVisible(true);
      return;
    }

    setConfirmConfig({
      title: "Save Changes",
      message:
        "Are you sure you want to save the changes made to this assignment?",
      type: "save",
      onConfirm: () => {
        setConfirmModalVisible(false);
        setIsSaving(true);
        setTimeout(() => {
          updateTask(editingTask);
          setEditModalVisible(false);
          setEditingTask(null);
          setIsSaving(false);
        }, 400);
      },
    });
    setConfirmModalVisible(true);
  };

  const promptDeleteTask = () => {
    if (!editingTask) return;
    setConfirmConfig({
      title: "Delete Assignment",
      message:
        "Are you sure you want to delete this assignment? This action cannot be undone.",
      type: "delete",
      onConfirm: () => {
        setConfirmModalVisible(false);
        deleteTask(editingTask.id);
        setEditModalVisible(false);
        setEditingTask(null);
      },
    });
    setConfirmModalVisible(true);
  };

  const incompleteTasks = tasks
    .filter((t: Task) => t.status === "incomplete")
    .sort((a: Task, b: Task) => {
      const urgencyA = getTaskUrgency(a.dueDate);
      const urgencyB = getTaskUrgency(b.dueDate);
      if (urgencyA === "late" && urgencyB !== "late") return -1;
      if (urgencyA !== "late" && urgencyB === "late") return 1;
      if (urgencyA === "today" && urgencyB !== "today") return -1;
      if (urgencyA !== "today" && urgencyB === "today") return 1;
      if (urgencyA === "dueSoon" && urgencyB === "normal") return -1;
      if (urgencyA === "normal" && urgencyB === "dueSoon") return 1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

  return (
    <View style={[S.screen, { backgroundColor: theme.pageBg }]}>
      <ScrollView contentContainerStyle={S.scroll} nestedScrollEnabled={true}>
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
          <HomeSkeleton theme={theme} />
        ) : (
          <>
            {/* ── 2. Separate Welcome Back Greeting Card ── */}
            <View
              style={[
                styles.welcomeCard,
                {
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderLight,
                },
              ]}
            >
              <Text
                style={[styles.instaGreeting, { color: theme.textPrimary }]}
              >
                Welcome,{" "}
                <Text
                  style={[styles.instaNameHighlight, { color: theme.primary }]}
                >
                  {displayName}
                </Text>
                !
              </Text>
              <Text
                style={[styles.instaSubtext, { color: theme.textSecondary }]}
              >
                Here's your academic activity overview.
              </Text>
            </View>

            {/* ── Summary Section ── */}
            <Text style={[S.sectionHeaderFirst, { color: theme.textPrimary }]}>
              Summary
            </Text>
            <View style={styles.statsRow}>
              <View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderLight,
                  },
                ]}
              >
                <FaIcon
                  fa="fa-hourglass-half"
                  emoji="⏳"
                  size={18}
                  color={theme.warning}
                />
                <Text style={[styles.statNumber, { color: theme.textPrimary }]}>
                  {incompleteCount}
                </Text>
                <Text
                  style={[styles.statLabel, { color: theme.textSecondary }]}
                >
                  Incomplete
                </Text>
              </View>
              <View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderLight,
                  },
                ]}
              >
                <FaIcon
                  fa="fa-circle-check"
                  emoji="✅"
                  size={18}
                  color={theme.success}
                />
                <Text style={[styles.statNumber, { color: theme.textPrimary }]}>
                  {completedCount}
                </Text>
                <Text
                  style={[styles.statLabel, { color: theme.textSecondary }]}
                >
                  Completed
                </Text>
              </View>
              <View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderLight,
                  },
                ]}
              >
                <FaIcon
                  fa="fa-box-archive"
                  emoji="📦"
                  size={18}
                  color={theme.textSecondary}
                />
                <Text style={[styles.statNumber, { color: theme.textPrimary }]}>
                  {archivedCount}
                </Text>
                <Text
                  style={[styles.statLabel, { color: theme.textSecondary }]}
                >
                  Archived
                </Text>
              </View>
              <View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderLight,
                  },
                ]}
              >
                <FaIcon
                  fa="fa-graduation-cap"
                  emoji="🎓"
                  size={18}
                  color={theme.primary}
                />
                <Text style={[styles.statNumber, { color: theme.textPrimary }]}>
                  {activeClasses.length}
                </Text>
                <Text
                  style={[styles.statLabel, { color: theme.textSecondary }]}
                >
                  Classes
                </Text>
              </View>
            </View>

            {/* ── Incomplete tasks card ── */}
            <Text
              style={[
                S.sectionHeader,
                { marginTop: 24, color: theme.textPrimary },
              ]}
            >
              Incomplete Assignments
            </Text>
            <View
              style={[
                S.card,
                {
                  marginBottom: 16,
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderLight,
                },
              ]}
            >
              <View style={[S.row, { marginBottom: 12, gap: 6 }]}>
                <FaIcon
                  fa="fa-clipboard-list"
                  emoji="📋"
                  size={16}
                  color={theme.primary}
                />
                <Text
                  style={[
                    S.sectionHeaderFirst,
                    { margin: 0, color: theme.textPrimary },
                  ]}
                >
                  Pending Tasks ({incompleteTasks.length})
                </Text>
              </View>

              {incompleteTasks.length === 0 ? (
                <Text style={[S.emptyText, { color: theme.textSecondary }]}>
                  🎉 All caught up! No incomplete assignments.
                </Text>
              ) : (
                incompleteTasks.map((task: Task) => {
                  const urgency = getTaskUrgency(task.dueDate);
                  const isLate = urgency === "late";
                  const isToday = urgency === "today";
                  const isDueSoon = urgency === "dueSoon";

                  return (
                    <View
                      key={task.id}
                      style={[
                        S.taskCard,
                        {
                          backgroundColor: theme.cardBg,
                          borderColor: theme.borderLight,
                        },
                        getUrgencyCardStyle(urgency),
                        { flexDirection: "column", alignItems: "stretch" },
                      ]}
                    >
                      <TouchableOpacity
                        style={{ flexDirection: "row", alignItems: "center" }}
                        onPress={() => openTaskDetail(task)}
                        activeOpacity={0.75}
                      >
                        {/* Outline Checkbox */}
                        <TouchableOpacity
                          style={{ marginRight: 10 }}
                          onPress={(e) => {
                            e.stopPropagation();
                            toggleTaskStatus(task.id, task.status);
                          }}
                        >
                          <FaIcon
                            fa="fa-square"
                            emoji="⬜"
                            size={18}
                            color={
                              isLate || isToday
                                ? theme.danger
                                : isDueSoon
                                  ? theme.warning
                                  : theme.textMuted
                            }
                          />
                        </TouchableOpacity>

                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Text
                            style={[S.taskTitle, { color: theme.textPrimary }]}
                            numberOfLines={2}
                          >
                            {task.title}
                          </Text>
                          <Text
                            style={[
                              S.taskSubject,
                              { color: theme.textSecondary },
                            ]}
                            numberOfLines={1}
                          >
                            {task.subject}
                          </Text>
                        </View>

                        <View style={{ alignItems: "flex-end" }}>
                          <View style={styles.deadlineBadgeRow}>
                            {isLate && (
                              <View
                                style={[
                                  styles.badgeLate,
                                  isDarkMode && {
                                    backgroundColor: "#451a1f",
                                    borderColor: "#7f1d1d",
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.badgeLateText,
                                    isDarkMode && { color: "#fca5a5" },
                                  ]}
                                >
                                  LATE
                                </Text>
                              </View>
                            )}
                            {isToday && (
                              <View
                                style={[
                                  styles.badgeToday,
                                  isDarkMode && {
                                    backgroundColor: "#451a1f",
                                    borderColor: "#7f1d1d",
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.badgeTodayText,
                                    isDarkMode && { color: "#fca5a5" },
                                  ]}
                                >
                                  TODAY
                                </Text>
                              </View>
                            )}
                            {isDueSoon && (
                              <View
                                style={[
                                  styles.badgeDueSoon,
                                  isDarkMode && {
                                    backgroundColor: "#452c08",
                                    borderColor: "#78350f",
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.badgeDueSoonText,
                                    isDarkMode && { color: "#fcd34d" },
                                  ]}
                                >
                                  DUE SOON
                                </Text>
                              </View>
                            )}
                            <Text
                              style={[
                                S.taskDate,
                                { color: theme.textSecondary },
                                (isLate || isToday) && {
                                  color: isDarkMode ? "#fca5a5" : theme.danger,
                                },
                              ]}
                            >
                              {isToday ? "" : task.dueDate}
                            </Text>
                          </View>
                          <Text
                            style={[
                              S.taskInstructor,
                              { color: theme.textSecondary },
                            ]}
                            numberOfLines={1}
                          >
                            {task.instructor}
                          </Text>
                        </View>
                      </TouchableOpacity>

                      {/* Render Subtasks directly on the task card with functional checkboxes */}
                      {task.subtasks && task.subtasks.length > 0 && (
                        <View
                          style={[
                            styles.subtaskInlineContainer,
                            { borderTopColor: theme.borderLight },
                          ]}
                        >
                          {task.subtasks.map((sub: Subtask) => (
                            <TouchableOpacity
                              key={sub.id}
                              style={styles.subtaskInlineItem}
                              onPress={() =>
                                toggleSubtaskStatus(task.id, sub.id)
                              }
                              activeOpacity={0.7}
                            >
                              <FaIcon
                                fa={
                                  sub.completed
                                    ? "fa-square-check"
                                    : "fa-square"
                                }
                                emoji={sub.completed ? "☑️" : "⬜"}
                                size={14}
                                color={
                                  sub.completed
                                    ? theme.success
                                    : theme.textMuted
                                }
                              />
                              <Text
                                style={[
                                  styles.subtaskInlineText,
                                  { color: theme.textPrimary },
                                  sub.completed && [
                                    styles.subtaskInlineTextDone,
                                    { color: theme.textMuted },
                                  ],
                                ]}
                                numberOfLines={1}
                              >
                                {sub.title}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </View>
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

      {/* ══ Modal 1: Add Assignment ══ */}
      <Modal visible={addModalVisible} transparent animationType="fade">
        <View style={S.modalOverlay}>
          <View
            style={[
              S.modalCard,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.borderLight,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={[S.modalTitle, { color: theme.textPrimary }]}>
              Add New Assignment
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                Task Name *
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
                placeholder="e.g. Activity 4 – DB Triggers"
                value={newTitle}
                onChangeText={setNewTitle}
                placeholderTextColor={theme.textMuted}
              />

              <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                Class / Subject *
              </Text>
              <View style={{ position: "relative", zIndex: 50 }}>
                <TouchableOpacity
                  style={[
                    styles.dropdownSelectButton,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.borderLight,
                    },
                  ]}
                  onPress={() => setIsClassDropdownOpen(!isClassDropdownOpen)}
                >
                  <View
                    style={[S.row, { gap: 8, flex: 1, alignItems: "center" }]}
                  >
                    <FaIcon
                      fa={getObjectIcon(selectedClass)}
                      emoji="📚"
                      size={16}
                      color={theme.primary}
                    />
                    <Text
                      style={[
                        styles.dropdownSelectText,
                        { color: theme.textPrimary },
                      ]}
                    >
                      {selectedClass ? selectedClass.name : "Select a class..."}
                    </Text>
                  </View>
                  <FaIcon
                    fa={
                      isClassDropdownOpen ? "fa-chevron-up" : "fa-chevron-down"
                    }
                    emoji="▼"
                    size={12}
                    color={theme.textSecondary}
                  />
                </TouchableOpacity>

                {isClassDropdownOpen && (
                  <View
                    style={[
                      styles.dropdownListContainer,
                      {
                        backgroundColor: theme.cardBg,
                        borderColor: theme.borderLight,
                      },
                    ]}
                  >
                    {activeClasses.map((cls) => (
                      <TouchableOpacity
                        key={cls.id}
                        style={[
                          styles.dropdownItem,
                          { borderBottomColor: theme.borderLight },
                          selectedClass.id === cls.id && {
                            backgroundColor: theme.primaryLight,
                          },
                        ]}
                        onPress={() => {
                          setSelectedClass(cls);
                          setIsClassDropdownOpen(false);
                        }}
                      >
                        <View
                          style={[
                            S.row,
                            { gap: 8, flex: 1, alignItems: "center" },
                          ]}
                        >
                          <FaIcon
                            fa={getObjectIcon(cls)}
                            emoji="📚"
                            size={16}
                            color={
                              selectedClass.id === cls.id
                                ? theme.primary
                                : theme.textSecondary
                            }
                          />
                          <Text
                            style={[
                              styles.dropdownItemText,
                              { color: theme.textPrimary },
                              selectedClass.id === cls.id && {
                                fontWeight: "bold",
                                color: theme.primary,
                              },
                            ]}
                          >
                            {cls.name}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              <Text style={[S.instructorInfo, { color: theme.textSecondary }]}>
                Instructor:{" "}
                <Text style={{ fontWeight: "bold", color: theme.textPrimary }}>
                  {selectedClass.instructor}
                </Text>
              </Text>

              <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                Description (Optional)
              </Text>
              <TextInput
                style={[
                  S.inputLarge,
                  {
                    backgroundColor: theme.inputBg,
                    color: theme.textPrimary,
                    borderColor: theme.borderLight,
                  },
                ]}
                placeholder="Add details, instructions, or notes…"
                value={newDescription}
                onChangeText={setNewDescription}
                multiline
                placeholderTextColor={theme.textMuted}
              />

              <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                Subtasks (Optional)
              </Text>
              <View style={[S.row, { gap: 8, marginBottom: 8 }]}>
                <TextInput
                  style={[
                    S.input,
                    {
                      flex: 1,
                      marginBottom: 0,
                      backgroundColor: theme.inputBg,
                      color: theme.textPrimary,
                      borderColor: theme.borderLight,
                    },
                  ]}
                  placeholder="Add a subtask…"
                  value={subtaskInput}
                  onChangeText={setSubtaskInput}
                  placeholderTextColor={theme.textMuted}
                />
                <TouchableOpacity
                  style={[S.addSubtaskBtn, { backgroundColor: theme.primary }]}
                  onPress={handleAddSubtask}
                >
                  <Text style={S.btnPrimaryText}>Add</Text>
                </TouchableOpacity>
              </View>

              {modalSubtasks.map((sub) => (
                <View
                  key={sub.id}
                  style={[
                    S.subtaskChip,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.borderLight,
                    },
                  ]}
                >
                  <TouchableOpacity
                    style={[S.row, { flex: 1, alignItems: "center" }]}
                    onPress={() => handleToggleAddSubtask(sub.id)}
                    activeOpacity={0.7}
                  >
                    <FaIcon
                      fa={sub.completed ? "fa-square-check" : "fa-square"}
                      emoji={sub.completed ? "☑️" : "⬜"}
                      size={14}
                      color={sub.completed ? theme.success : theme.textMuted}
                    />

                    <Text
                      style={[
                        S.subtaskText,
                        { color: theme.textPrimary },
                        sub.completed && [
                          S.subtaskTextDone,
                          { color: theme.textMuted },
                        ],
                        { flex: 1, marginLeft: 8 },
                      ]}
                      numberOfLines={1}
                    >
                      {sub.title}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => handleRemoveSubtask(sub.id)}>
                    <FaIcon
                      fa="fa-xmark"
                      emoji=""
                      size={16}
                      color={theme.danger}
                    />
                  </TouchableOpacity>
                </View>
              ))}

              <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                Deadline *
              </Text>
              <View style={styles.dateInputContainer}>
                <TextInput
                  ref={addDateInputRef}
                  style={[
                    styles.styledDateInput,
                    {
                      flex: 1,
                      marginBottom: 0,
                      backgroundColor: theme.inputBg,
                      color: theme.textPrimary,
                      borderColor: theme.borderLight,
                    },
                  ]}
                  placeholder="YYYY-MM-DD"
                  value={newDueDate}
                  onChangeText={setNewDueDate}
                  placeholderTextColor={theme.textMuted}
                  {...(Platform.OS === "web" ? ({ type: "date" } as any) : {})}
                />
                {Platform.OS === "web" && (
                  <input
                    type="date"
                    style={{
                      position: "absolute",
                      opacity: 0,
                      pointerEvents: "none",
                      width: 0,
                      height: 0,
                    }}
                    ref={(el) => {
                      addDateInputRef.current = el;
                    }}
                    onChange={(e) => setNewDueDate(e.target.value)}
                  />
                )}
                <TouchableOpacity
                  style={[
                    styles.calendarIconButton,
                    {
                      backgroundColor: theme.primaryLight,
                      borderColor: theme.borderLight,
                    },
                  ]}
                  onPress={() => {
                    if (Platform.OS === "web") {
                      if (addDateInputRef.current) {
                        try {
                          addDateInputRef.current.showPicker?.();
                        } catch {
                          addDateInputRef.current.focus();
                        }
                      }
                    }
                  }}
                >
                  <FaIcon
                    fa="fa-calendar-days"
                    emoji="📅"
                    size={18}
                    color={theme.primary}
                  />
                </TouchableOpacity>
              </View>

              <View
                style={[
                  S.row,
                  {
                    justifyContent: "flex-end",
                    gap: 10,
                    marginTop: 14,
                    marginBottom: 10,
                  },
                ]}
              >
                <TouchableOpacity
                  style={[S.btnCancel, { backgroundColor: theme.inputBg }]}
                  onPress={() => setAddModalVisible(false)}
                >
                  <Text
                    style={[S.btnCancelText, { color: theme.textSecondary }]}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[S.btnPrimary, { backgroundColor: theme.primary }]}
                  onPress={handleSaveNewTask}
                >
                  <Text style={S.btnPrimaryText}>Save Assignment</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ══ Modal 2: Task Detail / Edit ══ */}
      <Modal visible={editModalVisible} transparent animationType="fade">
        <View style={S.modalOverlay}>
          {editingTask && (
            <View
              style={[
                S.modalCard,
                {
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderLight,
                  borderWidth: 1,
                },
              ]}
            >
              <Text style={[S.modalTitle, { color: theme.textPrimary }]}>
                Task Details & Editing
              </Text>

              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                  Task Name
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
                  value={editingTask.title}
                  onChangeText={(t) =>
                    setEditingTask({ ...editingTask, title: t })
                  }
                  placeholderTextColor={theme.textMuted}
                />

                <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                  Class / Subject
                </Text>
                <View style={{ position: "relative", zIndex: 50 }}>
                  <TouchableOpacity
                    style={[
                      styles.dropdownSelectButton,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.borderLight,
                      },
                    ]}
                    onPress={() =>
                      setEditClassDropdownOpen(!editClassDropdownOpen)
                    }
                  >
                    <View
                      style={[S.row, { gap: 8, flex: 1, alignItems: "center" }]}
                    >
                      <FaIcon
                        fa={getClassIcon(editingTask.subject)}
                        emoji="📚"
                        size={16}
                        color={theme.primary}
                      />
                      <Text
                        style={[
                          styles.dropdownSelectText,
                          { color: theme.textPrimary },
                        ]}
                      >
                        {editingTask.subject || "Select a class..."}
                      </Text>
                    </View>
                    <FaIcon
                      fa={
                        editClassDropdownOpen
                          ? "fa-chevron-up"
                          : "fa-chevron-down"
                      }
                      emoji="▼"
                      size={12}
                      color={theme.textSecondary}
                    />
                  </TouchableOpacity>

                  {editClassDropdownOpen && (
                    <View
                      style={[
                        styles.dropdownListContainer,
                        {
                          backgroundColor: theme.cardBg,
                          borderColor: theme.borderLight,
                        },
                      ]}
                    >
                      {activeClasses.map((cls) => (
                        <TouchableOpacity
                          key={cls.id}
                          style={[
                            styles.dropdownItem,
                            { borderBottomColor: theme.borderLight },
                            editingTask.subject === cls.name && {
                              backgroundColor: theme.primaryLight,
                            },
                          ]}
                          onPress={() => {
                            setEditingTask({
                              ...editingTask,
                              subject: cls.name,
                              instructor: cls.instructor,
                            });
                            setEditClassDropdownOpen(false);
                          }}
                        >
                          <View
                            style={[
                              S.row,
                              { gap: 8, flex: 1, alignItems: "center" },
                            ]}
                          >
                            <FaIcon
                              fa={getObjectIcon(cls)}
                              emoji="📚"
                              size={16}
                              color={
                                editingTask.subject === cls.name
                                  ? theme.primary
                                  : theme.textSecondary
                              }
                            />
                            <Text
                              style={[
                                styles.dropdownItemText,
                                { color: theme.textPrimary },
                                editingTask.subject === cls.name && {
                                  fontWeight: "bold",
                                  color: theme.primary,
                                },
                              ]}
                            >
                              {cls.name}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                <Text
                  style={[S.instructorInfo, { color: theme.textSecondary }]}
                >
                  Instructor:{" "}
                  <Text
                    style={{ fontWeight: "bold", color: theme.textPrimary }}
                  >
                    {editingTask.instructor}
                  </Text>
                </Text>

                <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                  Description
                </Text>
                <TextInput
                  style={[
                    S.inputLarge,
                    {
                      backgroundColor: theme.inputBg,
                      color: theme.textPrimary,
                      borderColor: theme.borderLight,
                    },
                  ]}
                  value={editingTask.description || ""}
                  onChangeText={(t) =>
                    setEditingTask({ ...editingTask, description: t })
                  }
                  multiline
                  placeholderTextColor={theme.textMuted}
                />

                <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                  Subtasks
                </Text>
                <View style={[S.row, { gap: 8, marginBottom: 8 }]}>
                  <TextInput
                    style={[
                      S.input,
                      {
                        flex: 1,
                        marginBottom: 0,
                        backgroundColor: theme.inputBg,
                        color: theme.textPrimary,
                        borderColor: theme.borderLight,
                      },
                    ]}
                    placeholder="Add a subtask…"
                    value={editSubtaskInput}
                    onChangeText={setEditSubtaskInput}
                    placeholderTextColor={theme.textMuted}
                  />
                  <TouchableOpacity
                    style={[
                      S.addSubtaskBtn,
                      { backgroundColor: theme.primary },
                    ]}
                    onPress={handleAddEditSubtask}
                  >
                    <Text style={S.btnPrimaryText}>Add</Text>
                  </TouchableOpacity>
                </View>

                {editingTask.subtasks.map((sub) => (
                  <View
                    key={sub.id}
                    style={[
                      S.subtaskChip,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.borderLight,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      style={[S.row, { flex: 1, alignItems: "center" }]}
                      onPress={() => handleToggleSubtaskCompletion(sub.id)}
                      activeOpacity={0.7}
                    >
                      <FaIcon
                        fa={sub.completed ? "fa-square-check" : "fa-square"}
                        emoji={sub.completed ? "☑️" : "⬜"}
                        size={14}
                        color={sub.completed ? theme.success : theme.textMuted}
                      />

                      <Text
                        style={[
                          S.subtaskText,
                          { color: theme.textPrimary },
                          sub.completed && [
                            S.subtaskTextDone,
                            { color: theme.textMuted },
                          ],
                          { flex: 1, marginLeft: 8 },
                        ]}
                        numberOfLines={1}
                      >
                        {sub.title}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleRemoveEditSubtask(sub.id)}
                    >
                      <FaIcon
                        fa="fa-xmark"
                        emoji=""
                        size={16}
                        color={theme.danger}
                      />
                    </TouchableOpacity>
                  </View>
                ))}

                <Text style={[S.fieldLabel, { color: theme.textSecondary }]}>
                  Deadline
                </Text>
                <View style={styles.dateInputContainer}>
                  <TextInput
                    ref={editDateInputRef}
                    style={[
                      styles.styledDateInput,
                      {
                        flex: 1,
                        marginBottom: 0,
                        backgroundColor: theme.inputBg,
                        color: theme.textPrimary,
                        borderColor: theme.borderLight,
                      },
                    ]}
                    value={editingTask.dueDate}
                    onChangeText={(t) =>
                      setEditingTask({ ...editingTask, dueDate: t })
                    }
                    placeholderTextColor={theme.textMuted}
                    {...(Platform.OS === "web"
                      ? ({ type: "date" } as any)
                      : {})}
                  />
                  {Platform.OS === "web" && (
                    <input
                      type="date"
                      style={{
                        position: "absolute",
                        opacity: 0,
                        pointerEvents: "none",
                        width: 0,
                        height: 0,
                      }}
                      ref={(el) => {
                        editDateInputRef.current = el;
                      }}
                      onChange={(e) =>
                        setEditingTask({
                          ...editingTask,
                          dueDate: e.target.value,
                        })
                      }
                    />
                  )}
                  <TouchableOpacity
                    style={[
                      styles.calendarIconButton,
                      {
                        backgroundColor: theme.primaryLight,
                        borderColor: theme.borderLight,
                      },
                    ]}
                    onPress={() => {
                      if (Platform.OS === "web") {
                        if (editDateInputRef.current) {
                          try {
                            editDateInputRef.current.showPicker?.();
                          } catch {
                            editDateInputRef.current.focus();
                          }
                        }
                      }
                    }}
                  >
                    <FaIcon
                      fa="fa-calendar-days"
                      emoji="📅"
                      size={18}
                      color={theme.primary}
                    />
                  </TouchableOpacity>
                </View>

                <View
                  style={[
                    S.rowSpaceBetween,
                    { marginTop: 14, marginBottom: 10 },
                  ]}
                >
                  <TouchableOpacity
                    style={[S.btnDanger, { backgroundColor: theme.danger }]}
                    onPress={promptDeleteTask}
                  >
                    <Text style={S.btnWhiteText}>Delete</Text>
                  </TouchableOpacity>
                  <View style={[S.row, { gap: 10 }]}>
                    <TouchableOpacity
                      style={[S.btnCancel, { backgroundColor: theme.inputBg }]}
                      onPress={() => setEditModalVisible(false)}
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
                    <TouchableOpacity
                      style={[S.btnPrimary, { backgroundColor: theme.primary }]}
                      onPress={promptSaveEditedTask}
                    >
                      <Text style={S.btnPrimaryText}>Save</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>

      {/* ══ Confirmation Modal Overlay ══ */}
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
                    ? "Delete"
                    : confirmConfig.type === "error"
                      ? "Got it"
                      : "Confirm"}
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
    marginBottom: 12,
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
  welcomeCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  instaGreeting: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  instaNameHighlight: {
    color: Colors.primary,
  },
  instaSubtext: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  deadlineBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  badgeLate: {
    backgroundColor: "#fee2e2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#fca5a5",
  },
  badgeLateText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#dc2626",
  },
  badgeToday: {
    backgroundColor: "#fee2e2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#fca5a5",
  },
  badgeTodayText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#dc2626",
  },
  badgeDueSoon: {
    backgroundColor: "#fef3c7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  badgeDueSoonText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#d97706",
  },
  subtaskInlineContainer: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    gap: 6,
  },
  subtaskInlineItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 2,
  },
  subtaskInlineText: {
    fontSize: 13,
  },
  subtaskInlineTextDone: {
    textDecorationLine: "line-through",
  },
  dateInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  styledDateInput: {
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  calendarIconButton: {
    backgroundColor: Colors.primaryLight || "#eff6ff",
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.sm,
    padding: 11,
    justifyContent: "center",
    alignItems: "center",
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
  dropdownSelectButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 6,
  },
  dropdownSelectText: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: "500",
  },
  dropdownListContainer: {
    position: "absolute",
    top: 52,
    left: 0,
    right: 0,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.sm,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 100,
    overflow: "hidden",
  },
  dropdownItem: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  dropdownItemText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 4,
  },
  statCard: {
    flex: 1,
    minWidth: 72,
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.md,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
    gap: 4,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: "500",
    textAlign: "center",
  },
});
