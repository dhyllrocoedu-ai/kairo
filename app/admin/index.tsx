import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { getAdminStats, getUserRole } from '@/lib/social';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Stats {
    totalUsers: number;
    totalPosts: number;
    openFeedback: number;
    pendingReports: number;
}

export default function AdminDashboardScreen() {
    const { user } = useAuth();
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [userRole, setUserRole] = useState<'user' | 'moderator' | 'admin'>('user');

    useEffect(() => {
        async function load() {
            if (!user) return;
            try {
                const role = await getUserRole(user.uid);
                setUserRole(role);
                if (role === 'admin' || role === 'moderator') {
                    const statsData = await getAdminStats();
                    setStats(statsData);
                }
            } catch (error) {
                console.error('Failed to load admin data:', error);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [user]);

    async function onRefresh() {
        setRefreshing(true);
        try {
            const statsData = await getAdminStats();
            setStats(statsData);
        } catch (error) {
            console.error('Failed to refresh:', error);
        } finally {
            setRefreshing(false);
        }
    }

    if (!user) {
        return (
            <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
                <ScreenHeader title="Admin Panel" showBack onBackPress={() => router.back()} />
                <View style={styles.center}>
                    <Ionicons name="lock-closed" size={48} color={colors.textMuted} />
                    <Text style={styles.emptyTitle}>Sign In Required</Text>
                    <Text style={styles.emptyText}>You must be signed in to access the admin panel.</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (userRole !== 'admin' && userRole !== 'moderator') {
        return (
            <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
                <ScreenHeader title="Admin Panel" showBack onBackPress={() => router.back()} />
                <View style={styles.center}>
                    <Ionicons name="shield-outline" size={48} color={colors.textMuted} />
                    <Text style={styles.emptyTitle}>Access Denied</Text>
                    <Text style={styles.emptyText}>You don't have permission to access the admin panel.</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
            <ScreenHeader
                title="Admin Panel"
                subtitle={userRole === 'admin' ? 'Administrator' : 'Moderator'}
                showBack
                onBackPress={() => router.back()}
            />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            >
                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <Ionicons name="people" size={28} color="#3498DB" />
                        <Text style={styles.statValue}>{stats?.totalUsers ?? '—'}</Text>
                        <Text style={styles.statLabel}>Total Users</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Ionicons name="images" size={28} color="#2ECC71" />
                        <Text style={styles.statValue}>{stats?.totalPosts ?? '—'}</Text>
                        <Text style={styles.statLabel}>Total Posts</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Ionicons name="chatbubble-ellipses" size={28} color="#F39C12" />
                        <Text style={styles.statValue}>{stats?.openFeedback ?? '—'}</Text>
                        <Text style={styles.statLabel}>Open Feedback</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Ionicons name="warning" size={28} color="#E74C3C" />
                        <Text style={styles.statValue}>{stats?.pendingReports ?? '—'}</Text>
                        <Text style={styles.statLabel}>Pending Reports</Text>
                    </View>
                </View>

                {/* Quick Actions */}
                <Text style={styles.sectionTitle}>Quick Actions</Text>

                <Pressable style={styles.actionCard} onPress={() => router.push('/admin/feedback' as any)}>
                    <View style={[styles.actionIcon, { backgroundColor: '#3498DB20' }]}>
                        <Ionicons name="chatbubble-ellipses-outline" size={24} color="#3498DB" />
                    </View>
                    <View style={styles.actionText}>
                        <Text style={styles.actionTitle}>Manage Feedback</Text>
                        <Text style={styles.actionDesc}>View and respond to user feedback</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </Pressable>

                <Pressable style={styles.actionCard} onPress={() => router.push('/admin/reports' as any)}>
                    <View style={[styles.actionIcon, { backgroundColor: '#E74C3C20' }]}>
                        <Ionicons name="flag-outline" size={24} color="#E74C3C" />
                    </View>
                    <View style={styles.actionText}>
                        <Text style={styles.actionTitle}>Review Reports</Text>
                        <Text style={styles.actionDesc}>Handle reported content and users</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </Pressable>

                {userRole === 'admin' && (
                    <>
                        <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>Admin Only</Text>

                        <Pressable style={styles.actionCard} onPress={() => {/* TODO: User management */}}>
                            <View style={[styles.actionIcon, { backgroundColor: '#9B59B620' }]}>
                                <Ionicons name="person-outline" size={24} color="#9B59B6" />
                            </View>
                            <View style={styles.actionText}>
                                <Text style={styles.actionTitle}>User Management</Text>
                                <Text style={styles.actionDesc}>Manage user roles and permissions</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                        </Pressable>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    scroll: { flex: 1 },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.xl * 3,
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.xl,
    },
    emptyTitle: {
        ...typography.heading,
        color: colors.text,
        marginTop: spacing.md,
    },
    emptyText: {
        ...typography.body,
        color: colors.textMuted,
        textAlign: 'center',
        marginTop: spacing.sm,
    },

    // Stats Grid
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
        marginBottom: spacing.xl,
    },
    statCard: {
        flex: 1,
        minWidth: '45%',
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: spacing.lg,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
    },
    statValue: {
        ...typography.title,
        color: colors.text,
        fontWeight: '700',
        marginTop: spacing.sm,
    },
    statLabel: {
        ...typography.caption,
        color: colors.textMuted,
        marginTop: spacing.xs,
    },

    // Section
    sectionTitle: {
        ...typography.subheading,
        color: colors.text,
        fontWeight: '600',
        marginBottom: spacing.md,
    },

    // Action Cards
    actionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: spacing.md,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
    },
    actionIcon: {
        width: 48,
        height: 48,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionText: {
        flex: 1,
    },
    actionTitle: {
        ...typography.subheading,
        color: colors.text,
        fontWeight: '600',
    },
    actionDesc: {
        ...typography.caption,
        color: colors.textMuted,
        marginTop: 2,
    },
});