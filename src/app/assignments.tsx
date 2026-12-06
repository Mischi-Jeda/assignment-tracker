// src/app/assignments.tsx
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

// ── Skeleton for Assignments Screen ─────────────────────────────
function AssignmentsSkeleton({ theme }: { theme: AppTheme }) {
  return (
    <View>
      {/* Title & Subtitle Skeleton */}
      <View style={[S.row, { marginBottom: 6, gap: 8 }]}>
        <SkeletonBlock width={20} height={20} borderRadius={6} />
        <SkeletonBlock width={150} height={24} borderRadius={6} />
      </View>
      <SkeletonBlock
        width={210}
        height={14}
        borderRadius={4}
        style={{ marginBottom: 16 }}
      />

      {/* Status Tabs Skeleton */}
      <View style={[S.row, { gap: 8, marginBottom: 14 }]}>
        <SkeletonBlock width={96} height={32} borderRadius={Radius.sm} />
        <SkeletonBlock width={96} height={32} borderRadius={Radius.sm} />
        <SkeletonBlock width={90} height={32} borderRadius={Radius.sm} />
      </View>

      {/* Filter Dropdowns Row Skeleton */}
      <View style={styles.filtersRow}>
        <View style={styles.filterColumn}>
          <SkeletonBlock
            width={64}
            height={11}
            borderRadius={4}
            style={{ marginBottom: 6 }}
          />
          <SkeletonBlock width="100%" height={40} borderRadius={Radius.sm} />
        </View>
        <View style={styles.filterColumn}>
          <SkeletonBlock
            width={78}
            height={11}
            borderRadius={4}
            style={{ marginBottom: 6 }}
          />
          <SkeletonBlock width="100%" height={40} borderRadius={Radius.sm} />
        </View>
      </View>

      {/* Assignments List Card Skeleton */}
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
          <SkeletonBlock width={14} height={14} borderRadius={4} />
          <SkeletonBlock width={140} height={16} borderRadius={6} />
        </View>

        {[0, 1, 2, 3].map((item) => (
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

export default function AssignmentsScreen() {
  const { isDarkMode, theme } = useAppTheme();

  const userContext = useUser() as any;
  const user = userContext?.user;
  void user;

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

  const [activeTab, setActiveTab] = useState<
    "incomplete" | "completed" | "archived"
  >("incomplete");
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>("All");
  const [isClassFilterDropdownOpen, setIsClassFilterDropdownOpen] =
    useState(false);

  // Date filter state ("All", "Today", "This Week", "This Month")
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>("All");
  const [isDateFilterDropdownOpen, setIsDateFilterDropdownOpen] =
    useState(false);

  const [isSaving, setIsSaving] = useState(false);

  // ── Confirmation Modal State ──────────────────────────────────
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    title: "",
    message: "",
    type: "save" as "save" | "delete" | "error",
    onConfirm: () => {},
  });

  // ── Add modal ─────────────────────────────────────────────────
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

  // ── Edit modal ────────────────────────────────────────────────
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

  // ── Deadline Helpers (Late, Today, Due Soon, Date filtering) ──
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

  const matchesDateFilter = (dateString: string) => {
    if (selectedDateFilter === "All") return true;
    if (!dateString) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(dateString);
    due.setHours(0, 0, 0, 0);

    const diffDays = (due.getTime() - today.getTime()) / (1000 * 3600 * 24);

    if (selectedDateFilter === "Today") {
      return diffDays === 0;
    }
    if (selectedDateFilter === "This Week") {
      return diffDays >= 0 && diffDays <= 7;
    }
    if (selectedDateFilter === "This Month") {
      return (
        due.getMonth() === today.getMonth() &&
        due.getFullYear() === today.getFullYear()
      );
    }
    return true;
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
    setModalSubtasks((prev) => [
      ...prev,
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

  const promptArchiveOrDeleteTask = () => {
    if (!editingTask) return;
    const isCompleted = editingTask.status === "completed";
    setConfirmConfig({
      title: isCompleted ? "Archive Assignment" : "Delete Assignment",
      message: isCompleted
        ? "Are you sure you want to archive this task?"
        : "Are you sure you want to delete this assignment? This action cannot be undone.",
      type: "delete",
      onConfirm: () => {
        setConfirmModalVisible(false);
        if (isCompleted) {
          toggleTaskStatus(editingTask.id, "completed");
        } else {
          deleteTask(editingTask.id);
        }
        setEditModalVisible(false);
        setEditingTask(null);
      },
    });
    setConfirmModalVisible(true);
  };

  const filteredAssignments = tasks.filter((task: Task) => {
    const matchesStatus = task.status === activeTab;
    const matchesClass =
      selectedClassFilter === "All" || task.subject === selectedClassFilter;
    const matchesDate = matchesDateFilter(task.dueDate);
    return matchesStatus && matchesClass && matchesDate;
  });

  const TABS = [
    {
      key: "incomplete",
      label: "Incomplete",
      fa: "fa-hourglass-half",
      emoji: "⏳",
    },
    {
      key: "completed",
      label: "Completed",
      fa: "fa-circle-check",
      emoji: "✅",
    },
    { key: "archived", label: "Archived", fa: "fa-box-archive", emoji: "📦" },
  ] as const;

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
          <AssignmentsSkeleton theme={theme} />
        ) : (
          <>
            {/* ── 2. Assignments Header ── */}
            <View style={[S.row, { marginBottom: 4, gap: 8 }]}>
              <FaIcon
                fa="fa-clipboard-list"
                emoji="📋"
                size={20}
                color={theme.primary}
              />
              <Text style={[S.pageTitle, { color: theme.textPrimary }]}>
                Assignments
              </Text>
            </View>
            <Text
              style={[
                S.pageSubtitle,
                { marginBottom: 16, color: theme.textSecondary },
              ]}
            >
              Track and organize your tasks.
            </Text>

            {/* ── Status tabs ── */}
            <View style={[S.row, { gap: 8, marginBottom: 14 }]}>
              {TABS.map((tab) => {
                const sel = activeTab === tab.key;
                return (
                  <TouchableOpacity
                    key={tab.key}
                    style={[
                      styles.tab,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.borderLight,
                      },
                      sel && {
                        backgroundColor: theme.primary,
                        borderColor: theme.primary,
                      },
                    ]}
                    onPress={() => setActiveTab(tab.key)}
                  >
                    <FaIcon
                      fa={tab.fa}
                      emoji={tab.emoji}
                      size={12}
                      color={sel ? "#fff" : theme.textMedium}
                    />
                    <Text
                      style={[
                        styles.tabText,
                        { color: theme.textMedium },
                        sel && styles.tabTextActive,
                      ]}
                    >
                      {"  "}
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* ── Dropdown Filters Row (Class Filter & Date Filter) ── */}
            <View
              style={[
                styles.filtersRow,
                {
                  zIndex:
                    isClassFilterDropdownOpen || isDateFilterDropdownOpen
                      ? 999
                      : 10,
                },
              ]}
            >
              {/* Class Filter Dropdown */}
              <View
                style={[
                  styles.filterColumn,
                  { zIndex: isClassFilterDropdownOpen ? 1000 : 1 },
                ]}
              >
                <Text
                  style={[
                    styles.filterDropdownLabel,
                    { color: theme.textSecondary },
                  ]}
                >
                  Class Filter
                </Text>
                <TouchableOpacity
                  style={[
                    styles.filterDropdownSelectButton,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.borderLight,
                    },
                  ]}
                  onPress={() => {
                    setIsClassFilterDropdownOpen(!isClassFilterDropdownOpen);
                    setIsDateFilterDropdownOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.filterDropdownSelectText,
                      { color: theme.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {selectedClassFilter === "All"
                      ? "All Classes"
                      : selectedClassFilter}
                  </Text>
                  <FaIcon
                    fa={
                      isClassFilterDropdownOpen
                        ? "fa-chevron-up"
                        : "fa-chevron-down"
                    }
                    emoji="▼"
                    size={12}
                    color={theme.textSecondary}
                  />
                </TouchableOpacity>

                {isClassFilterDropdownOpen && (
                  <View
                    style={[
                      styles.filterDropdownListContainer,
                      {
                        backgroundColor: theme.cardBg,
                        borderColor: theme.borderLight,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      style={[
                        styles.dropdownItem,
                        { borderBottomColor: theme.borderLight },
                        selectedClassFilter === "All" && {
                          backgroundColor: theme.primaryLight,
                        },
                      ]}
                      onPress={() => {
                        setSelectedClassFilter("All");
                        setIsClassFilterDropdownOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          { color: theme.textPrimary },
                          selectedClassFilter === "All" && {
                            fontWeight: "bold",
                            color: theme.primary,
                          },
                        ]}
                      >
                        All Classes
                      </Text>
                    </TouchableOpacity>
                    {activeClasses.map((cls) => (
                      <TouchableOpacity
                        key={cls.id}
                        style={[
                          styles.dropdownItem,
                          { borderBottomColor: theme.borderLight },
                          selectedClassFilter === cls.name && {
                            backgroundColor: theme.primaryLight,
                          },
                        ]}
                        onPress={() => {
                          setSelectedClassFilter(cls.name);
                          setIsClassFilterDropdownOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownItemText,
                            { color: theme.textPrimary },
                            selectedClassFilter === cls.name && {
                              fontWeight: "bold",
                              color: theme.primary,
                            },
                          ]}
                        >
                          {cls.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Date Filter Dropdown */}
              <View
                style={[
                  styles.filterColumn,
                  { zIndex: isDateFilterDropdownOpen ? 1000 : 1 },
                ]}
              >
                <Text
                  style={[
                    styles.filterDropdownLabel,
                    { color: theme.textSecondary },
                  ]}
                >
                  Due Date Filter
                </Text>
                <TouchableOpacity
                  style={[
                    styles.filterDropdownSelectButton,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.borderLight,
                    },
                  ]}
                  onPress={() => {
                    setIsDateFilterDropdownOpen(!isDateFilterDropdownOpen);
                    setIsClassFilterDropdownOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.filterDropdownSelectText,
                      { color: theme.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {selectedDateFilter === "All"
                      ? "All Dates"
                      : selectedDateFilter}
                  </Text>
                  <FaIcon
                    fa={
                      isDateFilterDropdownOpen
                        ? "fa-chevron-up"
                        : "fa-chevron-down"
                    }
                    emoji="▼"
                    size={12}
                    color={theme.textSecondary}
                  />
                </TouchableOpacity>

                {isDateFilterDropdownOpen && (
                  <View
                    style={[
                      styles.filterDropdownListContainer,
                      {
                        backgroundColor: theme.cardBg,
                        borderColor: theme.borderLight,
                      },
                    ]}
                  >
                    {["All", "Today", "This Week", "This Month"].map(
                      (filterName) => (
                        <TouchableOpacity
                          key={filterName}
                          style={[
                            styles.dropdownItem,
                            { borderBottomColor: theme.borderLight },
                            selectedDateFilter === filterName && {
                              backgroundColor: theme.primaryLight,
                            },
                          ]}
                          onPress={() => {
                            setSelectedDateFilter(filterName);
                            setIsDateFilterDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownItemText,
                              { color: theme.textPrimary },
                              selectedDateFilter === filterName && {
                                fontWeight: "bold",
                                color: theme.primary,
                              },
                            ]}
                          >
                            {filterName === "All" ? "All Dates" : filterName}
                          </Text>
                        </TouchableOpacity>
                      ),
                    )}
                  </View>
                )}
              </View>
            </View>

            {/* ── Assignments list ── */}
            <View
              style={[
                S.card,
                {
                  marginBottom: 16,
                  zIndex: 1,
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderLight,
                },
              ]}
            >
              <View style={[S.row, { marginBottom: 12, gap: 6 }]}>
                <FaIcon
                  fa="fa-list"
                  emoji="📝"
                  size={14}
                  color={theme.primary}
                />
                <Text
                  style={[
                    S.sectionHeaderFirst,
                    { margin: 0, color: theme.textPrimary },
                  ]}
                >
                  {activeTab.toUpperCase()} ({filteredAssignments.length})
                </Text>
              </View>

              {filteredAssignments.length === 0 ? (
                <Text style={[S.emptyText, { color: theme.textSecondary }]}>
                  No tasks found matching these filters.
                </Text>
              ) : (
                filteredAssignments.map((item: Task) => {
                  const isChecked = item.status !== "incomplete";
                  const urgency =
                    activeTab === "incomplete"
                      ? getTaskUrgency(item.dueDate)
                      : "normal";
                  const isLate = urgency === "late";
                  const isToday = urgency === "today";
                  const isDueSoon = urgency === "dueSoon";

                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        S.taskCard,
                        {
                          backgroundColor: theme.cardBg,
                          borderColor: theme.borderLight,
                        },
                        getUrgencyCardStyle(urgency),
                      ]}
                      onPress={() => openTaskDetail(item)}
                      activeOpacity={0.75}
                    >
                      {/* Checkbox */}
                      <TouchableOpacity
                        style={{ marginRight: 10 }}
                        onPress={(e) => {
                          e.stopPropagation();
                          toggleTaskStatus(item.id, item.status);
                        }}
                      >
                        <FaIcon
                          fa={isChecked ? "fa-square-check" : "fa-square"}
                          emoji=""
                          size={18}
                          color={
                            isLate || isToday
                              ? theme.danger
                              : isDueSoon
                                ? theme.warning
                                : theme.primary
                          }
                        />
                      </TouchableOpacity>

                      <View style={{ flex: 1, marginRight: 8 }}>
                        <Text
                          style={[
                            S.taskTitle,
                            { color: theme.textPrimary },
                            item.status === "completed" && {
                              textDecorationLine: "line-through",
                              color: theme.textSecondary,
                            },
                          ]}
                          numberOfLines={2}
                        >
                          {item.title}
                        </Text>
                        <Text
                          style={[
                            S.taskSubject,
                            { color: theme.textSecondary },
                          ]}
                          numberOfLines={1}
                        >
                          {item.subject}
                        </Text>
                      </View>

                      <View style={{ alignItems: "flex-end" }}>
                        <View style={styles.deadlineBadgeRow}>
                          {activeTab === "incomplete" && isLate && (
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
                          {activeTab === "incomplete" && isToday && (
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
                          {activeTab === "incomplete" && isDueSoon && (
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
                              activeTab === "incomplete" &&
                                (isLate || isToday) && {
                                  color: isDarkMode ? "#fca5a5" : theme.danger,
                                },
                            ]}
                          >
                            {isToday ? "" : item.dueDate}
                          </Text>
                        </View>
                        <Text
                          style={[
                            S.taskInstructor,
                            { color: theme.textSecondary },
                          ]}
                          numberOfLines={1}
                        >
                          {item.instructor}
                        </Text>
                      </View>
                    </TouchableOpacity>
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
                          { marginLeft: 8 },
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
                    style={[
                      editingTask.status === "completed"
                        ? S.btnWarning
                        : S.btnDanger,
                      {
                        backgroundColor:
                          editingTask.status === "completed"
                            ? theme.warning
                            : theme.danger,
                      },
                    ]}
                    onPress={promptArchiveOrDeleteTask}
                  >
                    <Text style={S.btnWhiteText}>
                      {editingTask.status === "completed"
                        ? "Archive"
                        : "Delete"}
                    </Text>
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

      {/* ══ Confirmation Modal Overlay (Stacked ABOVE Task Edit Modal) ══ */}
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
  filtersRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
    position: "relative",
  },
  filterColumn: {
    flex: 1,
    position: "relative",
  },
  filterDropdownLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  filterDropdownSelectButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  filterDropdownSelectText: {
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: "500",
  },
  filterDropdownListContainer: {
    position: "absolute",
    top: 56,
    left: 0,
    right: 0,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.sm,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
    zIndex: 9999,
    overflow: "hidden",
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: Colors.inputBg,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  tabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textMedium,
  },
  tabTextActive: {
    color: "#ffffff",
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
});
