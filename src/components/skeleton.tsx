import { useEffect, useRef } from "react";
import { Animated, ViewStyle } from "react-native";

function SkeletonBlock({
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
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: Colors.inputBg,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

function HomeSkeleton() {
  return (
    <View>
      {/* Welcome Card Skeleton */}
      <View style={styles.welcomeCard}>
        <SkeletonBlock width="55%" height={22} borderRadius={6} style={{ marginBottom: 8 }} />
        <SkeletonBlock width="75%" height={14} borderRadius={6} />
      </View>

      {/* Summary Skeleton */}
      <Text style={S.sectionHeaderFirst}>Summary</Text>
      <View style={styles.statsRow}>
        {[0, 1, 2, 3].map((idx) => (
          <View key={idx} style={styles.statCard}>
            <SkeletonBlock width={20} height={20} borderRadius={10} />
            <SkeletonBlock width={32} height={24} borderRadius={6} style={{ marginTop: 4 }} />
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