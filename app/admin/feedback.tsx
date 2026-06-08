import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { getUserRole, replyToFeedback, subscribeToFeedback, updateFeedbackStatus } from '@/lib/social';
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
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface FeedbackItem {
    id: string;
    userId: string;
    userName: string;
    userEmail?: string;
    type: 'bug' | 'feature' | 'general' | 'support';
    subject: string;
    message: string;
    status: 'open' | 'in-progress' | 'resolved' | 'closed';
    priority?: 'low' | 'medium' | 'high' | 'critical';
    adminReply?: string;
    createdAt: any;
    updatedAt: any;
}

const TYPE_COLORS: Record<string, string> = {
    bug: '#E74C3C',
    feature: '#F39C12',
    general: '#3498DB',
    support: '#2ECC71',
};

const STATUS_COLORS: Record<string, string> = {
    open: '#E74C3C',
    'in-progress': '#F39C12',
    resolved: '#2ECC71',
    closed: '#95A5A6',
};

const PRIORITY_COLORS: Record<string, string> = {
    low: '#95A5A6',
    medium: '#F39C12',
    high: '#E67E22',
    critical: '#E74C3C',
};

export default function AdminFeedbackScreen() {
    const { user } = useAuth();
    const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
    const [filter, setFilter] = useState<string>('all');
    const [userRole, setUserRole] = useState<'user' | 'moderator' | 'admin'>('user');
    const [refreshing, setRefreshing] = useState(false);
    const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
    const [replyText, setReplyText] = useState('');
    const [showReplyModal, setShowReplyModal] = useState(false);

    useEffect(() => {
        if (!user) return;
        getUserRole(user.uid).then(setUserRole);
    }, [user]);

    useEffect(() => {
        const unsub = subscribeToFeedback(
            (items) => setFeedback(items as FeedbackItem[]),
            filter === 'all' ? undefined : filter,
        );
        return unsub;
    }, [filter]);

    async function onRefresh() {
        setRefreshing(true);
        await new Promise((r) => setTimeout(r, 500));
        setRefreshing(false);
    }

    async function handleStatusChange(feedbackId: string, newStatus: FeedbackItem['status']) {
        try {
            await updateFeedbackStatus(feedbackId, newStatus, user?.uid);
        } catch (error) {
            console.error('Failed to update status:', error);
            Alert.alert('Error', 'Failed to update feedback status.');
        }
    }

    async function handleReply() {
        if (!selectedFeedback || !replyText.trim() || !user) return;
        try {
            await replyToFeedback(selectedFeedback.id, replyText.trim(), user.uid);
            setShowReplyModal(false);
            setReplyText('');
            setSelectedFeedback(null);
        } catch (error) {
            console.error('Failed to reply:', error);
            Alert.alert('Error', 'Failed to send reply.');
        }
    }

    if (userRole !== 'admin' && userRole !== 'moderator') {
        return (
            <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
                <ScreenHeader title="Feedback" showBack onBackPress={() => router.back()} />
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
                title="User Feedback"
                subtitle={`${feedback.length} total`}
                showBack
                onBackPress={() => router.back()}
            />

            {/* Filter Tabs */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
                {['all', 'open', 'in-progress', 'resolved', 'closed'].map((f) => (
                    <Pressable
                        key={f}
                        style={[styles.filterTab, filter === f && styles.filterTabActive]}
                        onPress={() => setFilter(f)}
                    >
                        <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
                            {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1).replace('-', ' ')}
                        </Text>
                    </Pressable>
                ))}
            </ScrollView>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            >
                {feedback.length === 0 ? (
                    <View style={styles.empty}>
                        <Ionicons name="chatbubble-ellipses-outline" size={48} color={colors.textMuted} />
                        <Text style={styles.emptyTitle}>No Feedback</Text>
                        <Text style={styles.emptyText}>No feedback matches the current filter.</Text>
                    </View>
                ) : (
                    feedback.map((item) => (
                        <Pressable key={item.id} style={styles.card} onPress={() => {
                            setSelectedFeedback(item);
                            setReplyText(item.adminReply || '');
                            setShowReplyModal(true);
                        }}>
                            {/* Header */}
                            <View style={styles.cardHeader}>
                                <View style={styles.cardHeaderLeft}>
                                    <View style={[styles.typeBadge, { backgroundColor: TYPE_COLORS[item.type] + '20' }]}>
                                        <Text style={[styles.typeBadgeText, { color: TYPE_COLORS[item.type] }]}>
                                            {item.type}
                                        </Text>
                                    </View>
                                    {item.priority && (
                                        <View style={[styles.priorityBadge, { backgroundColor: PRIORITY_COLORS[item.priority] + '20' }]}>
                                            <Text style={[styles.priorityBadgeText, { color: PRIORITY_COLORS[item.priority] }]}>
                                                {item.priority}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '20' }]}>
                                    <Text style={[styles.statusBadgeText, { color: STATUS_COLORS[item.status] }]}>
                                        {item.status}
                                    </Text>
                                </View>
                            </View>

                            {/* Subject & Message */}
                            <Text style={styles.subject}>{item.subject}</Text>
                            <Text style={styles.message} numberOfLines={3}>{item.message}</Text>

                            {/* User Info */}
                            <View style={styles.userInfo}>
                                <Ionicons name="person-circle-outline" size={16} color={colors.textMuted} />
                                <Text style={styles.userName}>{item.userName}</Text>
                                {item.userEmail && <Text style={styles.userEmail}>{item.userEmail}</Text>}
                            </View>

                            {/* Admin Reply Preview */}
                            {item.adminReply && (
                                <View style={styles.adminReplyPreview}>
                                    <Ionicons name="checkmark-circle" size={14} color="#2ECC71" />
                                    <Text style={styles.adminReplyPreviewText} numberOfLines={1}>
                                        Replied: {item.adminReply}
                                    </Text>
                                </View>
                            )}

                            {/* Status Actions */}
                            <View style={styles.actions}>
                                <Pressable
                                    style={[styles.actionBtn, { backgroundColor: '#F39C1220' }]}
                                    onPress={() => handleStatusChange(item.id, 'in-progress')}
                                >
                                    <Text style={[styles.actionBtnText, { color: '#F39C12' }]}>In Progress</Text>
                                </Pressable>
                                <Pressable
                                    style={[styles.actionBtn, { backgroundColor: '#2ECC7120' }]}
                                    onPress={() => handleStatusChange(item.id, 'resolved')}
                                >
                                    <Text style={[styles.actionBtnText, { color: '#2ECC71' }]}>Resolve</Text>
                                </Pressable>
                                <Pressable
                                    style={[styles.actionBtn, { backgroundColor: '#95A5A620' }]}
                                    onPress={() => handleStatusChange(item.id, 'closed')}
                                >
                                    <Text style={[styles.actionBtnText, { color: '#95A5A6' }]}>Close</Text>
                                </Pressable>
                            </View>
                        </Pressable>
                    ))
                )}
            </ScrollView>

            {/* Reply Modal */}
            <Modal visible={showReplyModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Reply to Feedback</Text>
                            <Pressable onPress={() => { setShowReplyModal(false); setSelectedFeedback(null); }}>
                                <Ionicons name="close" size={24} color={colors.text} />
                            </Pressable>
                        </View>

                        {selectedFeedback && (
                            <>
                                <Text style={styles.modalSubject}>{selectedFeedback.subject}</Text>
                                <View style={styles.modalMessageCard}>
                                    <Text style={styles.modalMessage}>{selectedFeedback.message}</Text>
                                </View>

                                <TextInput
                                    style={styles.replyInput}
                                    value={replyText}
                                    onChangeText={setReplyText}
                                    placeholder="Type your reply..."
                                    placeholderTextColor={colors.textMuted}
                                    multiline
                                    textAlignVertical="top"
                                />

                                <View style={styles.modalActions}>
                                    <Pressable
                                        style={[styles.modalBtn, styles.modalBtnCancel]}
                                        onPress={() => { setShowReplyModal(false); setSelectedFeedback(null); setReplyText(''); }}
                                    >
                                        <Text style={styles.modalBtnCancelText}>Cancel</Text>
                                    </Pressable>
                                    <Pressable
                                        style={[styles.modalBtn, styles.modalBtnSend, !replyText.trim() && styles.modalBtnDisabled]}
                                        onPress={handleReply}
                                        disabled={!replyText.trim()}
                                    >
                                        <Text style={styles.modalBtnSendText}>Send Reply</Text>
                                    </Pressable>
                                </View>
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
    filterTabActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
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
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    cardHeaderLeft: { flexDirection: 'row', gap: spacing.xs },
    typeBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
    typeBadgeText: { ...typography.caption, fontWeight: '600', textTransform: 'capitalize' },
    priorityBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
    priorityBadgeText: { ...typography.caption, fontWeight: '600', textTransform: 'capitalize' },
    statusBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
    statusBadgeText: { ...typography.caption, fontWeight: '600', textTransform: 'capitalize' },
    subject: { ...typography.subheading, color: colors.text, fontWeight: '600', marginBottom: spacing.xs },
    message: { ...typography.body, color: colors.textSecondary, lineHeight: 20, marginBottom: spacing.sm },
    userInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.sm },
    userName: { ...typography.caption, color: colors.text, fontWeight: '500' },
    userEmail: { ...typography.caption, color: colors.textMuted },
    adminReplyPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: '#2ECC7110',
        borderRadius: radius.sm,
        padding: spacing.xs,
        marginBottom: spacing.sm,
    },
    adminReplyPreviewText: { ...typography.caption, color: '#2ECC71', flex: 1 },
    actions: { flexDirection: 'row', gap: spacing.xs },
    actionBtn: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.sm },
    actionBtnText: { ...typography.caption, fontWeight: '600' },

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
    modalSubject: { ...typography.subheading, color: colors.text, fontWeight: '600', marginBottom: spacing.sm },
    modalMessageCard: {
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        padding: spacing.md,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
    },
    modalMessage: { ...typography.body, color: colors.textSecondary, lineHeight: 20 },
    replyInput: {
        ...typography.body,
        color: colors.text,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        minHeight: 100,
        marginBottom: spacing.md,
    },
    modalActions: { flexDirection: 'row', gap: spacing.md },
    modalBtn: { flex: 1, padding: spacing.md, borderRadius: radius.md, alignItems: 'center' },
    modalBtnCancel: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    modalBtnCancelText: { ...typography.subheading, color: colors.textSecondary, fontWeight: '600' },
    modalBtnSend: { backgroundColor: colors.primary },
    modalBtnSendText: { ...typography.subheading, color: '#FFF', fontWeight: '600' },
    modalBtnDisabled: { opacity: 0.5 },
});