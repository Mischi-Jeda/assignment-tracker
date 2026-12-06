import { Colors, Radius, S } from "@/styles/shared";
import { useEffect } from "react";
import {
    Animated,
    Easing,
    Platform,
    StyleSheet,
    Text,
    View,
    ViewStyle,
} from "react-native";

// One shared pulse drives every block, so they breathe in sync and only
// a single animation loop runs no matter how many blocks are on screen.
const sharedPulse = new Animated.Value(0.5);
let activeBlocks = 0;
let sharedLoop: Animated.CompositeAnimation | null = null;

function retainPulse() {
  activeBlocks += 1;
  if (activeBlocks === 1) {
    sharedPulse.setValue(0.5);
    sharedLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sharedPulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(sharedPulse, {
          toValue: 0.5,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
      ]),
    );
    sharedLoop.start();
  }
}

function releasePulse() {
  activeBlocks = Math.max(0, activeBlocks - 1);
  if (activeBlocks === 0 && sharedLoop) {
    sharedLoop.stop();
    sharedLoop = null;
  }
}

export function SkeletonBlock({
  width,
  height,
  borderRadius = Radius.sm,
  style,
}: {
  width: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}) {
  useEffect(() => {
    retainPulse();
    return releasePulse;
  }, []);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: Colors.inputBg,
          opacity: sharedPulse,
        },
        style,
      ]}
    />
  );
}

export function HomeSkeleton() {
  return (
    <View>
      {/* Welcome Card Skeleton */}
      <View style={styles.welcomeCard}>
        <SkeletonBlock
          width="55%"
          height={22}
          borderRadius={6}
          style={{ marginBottom: 8 }}
        />
        <SkeletonBlock width="75%" height={14} borderRadius={6} />
      </View>

      {/* Summary Skeleton */}
      <Text style={S.sectionHeaderFirst}>Summary</Text>
      <View style={styles.statsRow}>
        {[0, 1, 2, 3].map((idx) => (
          <View key={idx} style={styles.statCard}>
            <SkeletonBlock width={20} height={20} borderRadius={10} />
            <SkeletonBlock
              width={32}
              height={24}
              borderRadius={6}
              style={{ marginTop: 4 }}
            />
            <SkeletonBlock width="80%" height={12} borderRadius={4} />
          </View>
        ))}
      </View>

      {/* Pending Tasks Skeleton */}
      <Text style={[S.sectionHeader, { marginTop: 24 }]}>
        Incomplete Assignments
      </Text>
      <View style={[S.card, { marginBottom: 16 }]}>
        <View style={[S.row, { marginBottom: 14, gap: 8 }]}>
          <SkeletonBlock width={16} height={16} borderRadius={4} />
          <SkeletonBlock width={150} height={16} borderRadius={6} />
        </View>

        {[0, 1, 2].map((item) => (
          <View
            key={item}
            style={[
              S.taskCard,
              { justifyContent: "space-between", alignItems: "center" },
            ]}
          >
            <View style={[S.row, { flex: 1, gap: 10 }]}>
              <SkeletonBlock width={18} height={18} borderRadius={4} />
              <View style={{ flex: 1, gap: 6 }}>
                <SkeletonBlock width="70%" height={15} borderRadius={4} />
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

export function PageSkeleton() {
  return (
    <View style={{ gap: 14 }}>
      <SkeletonBlock width="45%" height={22} borderRadius={6} />
      {[0, 1, 2, 3].map((item) => (
        <View key={item} style={[S.card, { gap: 10 }]}>
          <SkeletonBlock width="65%" height={16} borderRadius={6} />
          <SkeletonBlock width="90%" height={13} borderRadius={4} />
          <SkeletonBlock width="40%" height={13} borderRadius={4} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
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
});
