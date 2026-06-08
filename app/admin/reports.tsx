import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { deletePost, getUserRole, subscribeToReports, updateReportStatus } from '@/lib/social';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ReportItem {
    id: string;
    reportedBy: string;
    reportedByName: string;
    targetId: string;
    targetType: 'post' | 'comment' | 'user';
    reason: string;
    description?: string;
    status: 'pending' | 'reviewed' | 'action-taken' | 'dismissed';
    reviewedBy?: string;
    actionTaken?: string;
    createdAt: any;
}

const REASON_COLORS: Record<string, string> = {
    spam: '#E74C3C',
    harassment: '#E67E22',
    'hate-speech': '#C0392B',
    nudity: '#8E44AD',
    violence: '#D35400',
    misinformation: '#F39C12',
    copyright: '#2980B9',
    other: '#7F8C8D',
};

const STATUS_COLORS: Record<string, string> = {
    pending: '#E74C3C',
    reviewed: '#F39C12',
    'action-taken': '#2ECC71',
    dismissed: '#95A5A6',
};

const TARGET_ICONS: Record<string, any> = {
    post: 'image-outline',
    comment: 'chatbubble-outline',
    user: 'person-outline',
};

export default function AdminReportsScreen() {
    const { user } = useAuth();
    const [reports, setReports] = useState<ReportItem[]>([]);
    const [filter, setFilter] = useState<string>('pending');
    const [userRole, setUserRole] = useState<'user' | 'moderator' | 'admin'>('user');
    const [refreshing, setRefreshing] = useState(false);
    const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    useEffect(() => {
        if (!user) return;
        getUserRole(user.uid).then(setUserRole);
    }, [user]);

    useEffect(() => {
        const unsub = subscribeToReports(
            (items) => setReports(items as ReportItem[]),
            filter === 'all' ? undefined : filter,
        );
        return unsub;
    }, [filter]);

    async function onRefresh() {
        setRefreshing(true);
        await new Promise((r) => setTimeout(r, 500));
        setRefreshing(false);
    }

    async function handleAction(reportId: string, action: 'content-removed' | 'user-warned' | 'user-banned' | 'none') {
        if (!user) return;
        try {
            // If removing content and target is a post, delete it
            if (action === 'content-removed') {
                const report = reports.find((r) => r.id === reportId);
                if (report?.targetType === 'post') {
                    await deletePost(report.targetId);
                }
            }

            await updateReportStatus(reportId, 'action-taken', user.uid, action);
            setShowDetailModal(false);
            setSelectedReport(null);
        } catch (error) {
            console.error('Failed to take action:', error);
            Alert.alert('Error', 'Failed to process report.');
        }
    }

    async function handleDismiss(reportId: string) {
        if (!user) return;
        try {
            await updateReportStatus(reportId, 'dismissed', user.uid, 'none');
            setShowDetailModal(false);
            setSelectedReport(null);
        } catch (error) {
            console.error('Failed to dismiss report:', error);
            Alert.alert('Error', 'Failed to dismiss report.');
        }
    }

    function confirmAction(reportId: string, action: 'content-removed' | 'user-warned' | 'user-banned' | 'none') {
        const actionLabels: Record<string, string> = {
            'content-removed': 'Remove Content',
            'user-warned': 'Warn User',
            'user-banned': 'Ban User',
            none: 'No Action',
        };

        Alert.alert(
            `Confirm: ${actionLabels[action]}`,
            `Are you sure you want to ${action.replace('-', ' ')}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Confirm', onPress: () => handleAction(reportId, action), style: action === 'user-banned' ? 'destructive' : 'default' },
            ],
        );
    }

    if (userRole !== 'admin' && userRole !== 'moderator') {
        return (
            <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
                <ScreenHeader title="Reports" showBack onBackPress={() => router.back()} />
                <View style={styles.center}>
                    <Ionicons name="shield-outline" size={48} color={colors.textMuted} />
                    <Text style={styles.emptyTitle}>Access Denied</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
            <ScreenHeader
                title="Content Reports"
                subtitle={`${reports.length} ${filter === 'all' ? 'total' : filter}`}
                showBack
                onBackPress={() => router.back()}
            />

            {/* Filter Tabs */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
                {['all', 'pending', 'reviewed', 'action-taken', 'dismissed'].map((f) => (
                    <Pressable
                        key={f}
                        style={[styles.filterTab, filter === f && styles.filterTabActive]}
                        onPress={() => setFilter(f)}
                    >
                        <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
                            {f === 'all' ? 'All' : f === 'action-taken' ? 'Action Taken' : f.charAt(0).toUpperCase() + f.slice(1)}
                        </Text>
                    </Pressable>
                ))}
            </ScrollView>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            >
                {reports.length === 0 ? (
                    <View style={styles.empty}>
                        <Ionicons name="flag-outline" size={48} color={colors.textMuted} />
                        <Text style={styles.emptyTitle}>No Reports</Text>
                        <Text style={styles.emptyText}>No reports match the current filter.</Text>
                    </View>
                ) : (
                    reports.map((item) => (
                        <Pressable
                            key={item.id}
                            style={[styles.card, item.status === 'pending' && styles.cardPending]}
                            onPress={() => {
                                setSelectedReport(item);
                                setShowDetailModal(true);
                            }}
                        >
                            {/* Header */}
                            <View style={styles.cardHeader}>
                                <View style={styles.cardHeaderLeft}>
                                    <Ionicons name={TARGET_ICONS[item.targetType]} size={18} color={colors.primary} />
                                    <Text style={styles.targetType}>{item.targetType}</Text>
                                </View>
                                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '20' }]}>
                                    <Text style={[styles.statusBadgeText, { color: STATUS_COLORS[item.status] }]}>
                                        {item.status === 'action-taken' ? 'Action Taken' : item.status}
                                    </Text>
                                </View>
                            </View>

                            {/* Reason */}
                            <View style={[styles.reasonBadge, { backgroundColor: REASON_COLORS[item.reason] + '20' }]}>
                                <Text style={[styles.reasonBadgeText, { color: REASON_COLORS[item.reason] }]}>
                                    {item.reason.replace('-', ' ')}
                                </Text>
                            </View>

                            {/* Description */}
                            {item.description && (
                                <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                            )}

                            {/* Reporter & Target Info */}
                            <View style={styles.reportInfo}>
                                <Text style={styles.reporterName}>
                                    Reported by: {item.reportedByName}
                                </Text>
                                <Text style={styles.targetId}>
                                    Target: {item.targetId.substring(0, 12)}...
                                </Text>
                            </View>

                            {/* Action Taken Indicator */}
                            {item.actionTaken && item.actionTaken !== 'none' && (
                                <View style={styles.actionTakenBadge}>
                                    <Ionicons name="checkmark-circle" size={14} color="#2ECC71" />
                                    <Text style={styles.actionTakenText}>
                                        {item.actionTaken.replace('-', ' ')}
                                    </Text>
                                </View>
                            )}
                        </Pressable>
                    ))
                )}
            </ScrollView>

            {/* Detail Modal */}
            <Modal visible={showDetailModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Report Details</Text>
                            <Pressable onPress={() => { setShowDetailModal(false); setSelectedReport(null); }}>
                                <Ionicons name="close" size={24} color={colors.text} />
                            </Pressable>
                        </View>

                        {selectedReport && (
                            <>
                                <View style={styles.modalInfo}>
                                    <View style={[styles.reasonBadge, { backgroundColor: REASON_COLORS[selectedReport.reason] + '20', alignSelf: 'flex-start' }]}>
                                        <Text style={[styles.reasonBadgeText, { color: REASON_COLORS[selectedReport.reason] }]}>
                                            {selectedReport.reason.replace('-', ' ')}
                                        </Text>
                                    </View>

                                    <Text style={styles.modalLabel}>Reporter</Text>
                                    <Text style={styles.modalValue}>{selectedReport.reportedByName}</Text>

                                    <Text style={styles.modalLabel}>Target Type</Text>
                                    <Text style={styles.modalValue}>{selectedReport.targetType}</Text>

                                    <Text style={styles.modalLabel}>Target ID</Text>
                                    <Text style={styles.modalValue}>{selectedReport.targetId}</Text>

                                    {selectedReport.description && (
                                        <>
                                            <Text style={styles.modalLabel}>Description</Text>
                                            <View style={styles.modalDescCard}>
                                                <Text style={styles.modalDesc}>{selectedReport.description}</Text>
                                            </View>
                                        </>
                                    )}
                                </View>

                                {selectedReport.status === 'pending' && (
                                    <>
                                        <Text style={styles.modalSectionTitle}>Take Action</Text>
                                        <View style={styles.modalActions}>
                                            <Pressable
                                                style={[styles.actionButton, { backgroundColor: '#E74C3C20' }]}
                                                onPress={() => confirmAction(selectedReport.id, 'content-removed')}
                                            >
                                                <Ionicons name="trash-outline" size={18} color="#E74C3C" />
                                                <Text style={[styles.actionButtonText, { color: '#E74C3C' }]}>Remove</Text>
                                            </Pressable>
                                            <Pressable
                                                style={[styles.actionButton, { backgroundColor: '#F39C1220' }]}
                                                onPress={() => confirmAction(selectedReport.id, 'user-warned')}
                                            >
                                                <Ionicons name="warning-outline" size={18} color="#F39C12" />
                                                <Text style={[styles.actionButtonText, { color: '#F39C12' }]}>Warn</Text>
                                            </Pressable>
                                            <Pressable
                                                style={[styles.actionButton, { backgroundColor: '#C0392B20' }]}
                                                onPress={() => confirmAction(selectedReport.id, 'user-banned')}
                                            >
                                                <Ionicons name="ban-outline" size={18} color="#C0392B" />
                                                <Text style={[styles.actionButtonText, { color: '#C0392B' }]}>Ban</Text>
                                            </Pressable>
                                            <Pressable
                                                style={[styles.actionButton, { backgroundColor: '#95A5A620' }]}
                                                onPress={() => handleDismiss(selectedReport.id)}
                                            >
                                                <Ionicons name="close-circle-outline" size={18} color="#95A5A6" />
                                                <Text style={[styles.actionButtonText, { color: '#95A5A6' }]}>Dismiss</Text>
                                            </Pressable>
                                        </View>
                                    </>
                                )}

                                {selectedReport.status !== 'pending' && (
                                    <View style={styles.resolvedBadge}>
                                        <Ionicons name="checkmark-circle" size={20} color="#2ECC71" />
                                        <Text style={styles.resolvedText}>
                                            {selectedReport.actionTaken ? selectedReport.actionTaken.replace('-', ' ') : 'Processed'}
                                        </Text>
                                    </View>
                                )}
                            </>
                        )}
                    </View>
                </View>
            </Modal>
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
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
    empty: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl * 2 },
    emptyTitle: { ...typography.heading, color: colors.text, marginTop: spacing.md },
    emptyText: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm },

    // Filter Tabs
    filterScroll: { maxHeight: 48 },
    filterContent: { paddingHorizontal: spacing.lg, gap: spacing.sm },
    filterTab: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.full,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    filterTabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    filterTabText: { ...typography.caption, color: colors.textSecondary, fontWeight: '500' },
    filterTabTextActive: { color: '#FFF' },

    // Card
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: spacing.md,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
    },
    cardPending: { borderColor: '#E74C3C40', borderLeftWidth: 4 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
    cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    targetType: { ...typography.caption, color: colors.primary, fontWeight: '600', textTransform: 'capitalize' },
    statusBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
    statusBadgeText: { ...typography.caption, fontWeight: '600', textTransform: 'capitalize' },
    reasonBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm, alignSelf: 'flex-start', marginBottom: spacing.sm },
    reasonBadgeText: { ...typography.caption, fontWeight: '600', textTransform: 'capitalize' },
    description: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.sm },
    reportInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    reporterName: { ...typography.caption, color: colors.text, fontWeight: '500' },
    targetId: { ...typography.caption, color: colors.textMuted, fontFamily: 'monospace' },
    actionTakenBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm, backgroundColor: '#2ECC7110', borderRadius: radius.sm, padding: spacing.xs },
    actionTakenText: { ...typography.caption, color: '#2ECC71', textTransform: 'capitalize' },

    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: {
        backgroundColor: colors.background,
        borderTopLeftRadius: radius.xl,
        borderTopRightRadius: radius.xl,
        padding: spacing.lg,
        maxHeight: '80%',
    },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
    modalTitle: { ...typography.heading, color: colors.text },
    modalInfo: { marginBottom: spacing.lg },
    modalLabel: { ...typography.label, color: colors.textMuted, marginTop: spacing.md, marginBottom: spacing.xs },
    modalValue: { ...typography.body, color: colors.text },
    modalDescCard: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
    modalDesc: { ...typography.body, color: colors.textSecondary, lineHeight: 20 },
    modalSectionTitle: { ...typography.subheading, color: colors.text, fontWeight: '600', marginBottom: spacing.md },
    modalActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.md,
    },
    actionButtonText: { ...typography.caption, fontWeight: '600' },
    resolvedBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: '#2ECC7110', borderRadius: radius.md, padding: spacing.md, justifyContent: 'center' },
    resolvedText: { ...typography.subheading, color: '#2ECC71', fontWeight: '600', textTransform: 'capitalize' },
});