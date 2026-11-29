import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { blogApiService } from "@/src/lib/api/services/blog-service";
import {
  AVAILABLE_BLOG_IMAGES,
  BLOG_CATEGORIES,
  estimateReadTime,
  slugifyBlogTitle,
  type BlogPost,
  type BlogPostStatus,
} from "@/src/lib/store/blog";
import { useTablePagination } from "@/components/admin/use-table-pagination";
import type { BlogDraft } from "@/components/admin/blog/blog-views";

function createEmptyDraft(): BlogDraft {
  return {
    title: "",
    slug: "",
    excerpt: "",
    category: BLOG_CATEGORIES[0],
    author: "Aditi Rathore",
    publishedAt: new Date().toISOString().slice(0, 10),
    readTime: "",
    coverImage: AVAILABLE_BLOG_IMAGES[0].value,
    coverImageAlt: "",
    contentHtml: "<p>Write your story here...</p>",
    status: "active",
  };
}

export function useBlogManager(initialPosts: BlogPost[]) {
  const router = useRouter();
  const coverUploadRef = useRef<HTMLInputElement>(null);

  const [posts, setPosts] = useState<BlogPost[]>(initialPosts ?? []);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BlogPostStatus>("all");
  const [dialog, setDialog] = useState<"add" | "edit" | "view" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const slugLockedRef = useRef(false);
  const [editorSessionKey, setEditorSessionKey] = useState(0);
  const [draft, setDraft] = useState<BlogDraft>(createEmptyDraft);

  const [submitting, setSubmitting] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; message: string } | null>(
    null,
  );

  const loadLiveBlogs = () => {
    setLoading(true);
    blogApiService
      .list("all", true)
      .then((live) => setPosts(Array.isArray(live) ? live : []))
      .catch((err) => console.error("Failed to load admin blogs", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLiveBlogs();
  }, []);

  useEffect(() => {
    if (!dialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialog(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog]);

  const activeCount = useMemo(
    () => posts.filter((post) => post.status === "active").length,
    [posts],
  );
  const inactiveCount = posts.length - activeCount;

  const visiblePosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      if (statusFilter !== "all" && post.status !== statusFilter) return false;
      if (!q) return true;
      return `${post.title} ${post.slug} ${post.category} ${post.author}`
        .toLowerCase()
        .includes(q);
    });
  }, [posts, search, statusFilter]);

  const pagination = useTablePagination(visiblePosts);
  const activePost = useMemo(
    () => posts.find((post) => post.id === activeId),
    [posts, activeId],
  );

  function startAdd() {
    setFeedback(null);
    setActiveId(null);
    slugLockedRef.current = false;
    setDraft(createEmptyDraft());
    setEditorSessionKey((k) => k + 1);
    setDialog("add");
  }

  function startEdit(post: BlogPost) {
    setFeedback(null);
    setActiveId(post.id);
    slugLockedRef.current = true;
    setDraft({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      category: post.category,
      author: post.author,
      publishedAt: post.publishedAt,
      readTime: post.readTime,
      coverImage: post.coverImage,
      coverImageAlt: post.coverImageAlt,
      contentHtml: post.contentHtml,
      status: post.status,
    });
    setEditorSessionKey((k) => k + 1);
    setDialog("edit");
  }

  async function handleCoverUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setFeedback(null);
    try {
      const url = await blogApiService.uploadImage(file);
      setDraft((prev) => ({
        ...prev,
        coverImage: url,
        coverImageAlt:
          prev.coverImageAlt ||
          file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim(),
      }));
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Cover upload failed",
      });
    } finally {
      setUploadingCover(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    const payload = {
      title: draft.title.trim(),
      slug: (draft.slug.trim() || slugifyBlogTitle(draft.title)).toLowerCase(),
      excerpt: draft.excerpt.trim(),
      category: draft.category.trim() || BLOG_CATEGORIES[0],
      author: draft.author.trim() || "Aditi Rathore",
      publishedAt: draft.publishedAt.trim() || new Date().toISOString().slice(0, 10),
      readTime: draft.readTime.trim() || estimateReadTime(draft.contentHtml),
      coverImage: draft.coverImage.trim() || AVAILABLE_BLOG_IMAGES[0].value,
      coverImageAlt: draft.coverImageAlt.trim() || draft.title.trim(),
      contentHtml: draft.contentHtml,
      status: draft.status,
    };

    try {
      if (dialog === "edit" && activeId) {
        const updated = await blogApiService.update(activeId, payload);
        setPosts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setFeedback({ type: "success", message: `"${updated.title}" updated (${updated.status}).` });
      } else {
        const created = await blogApiService.create(payload);
        setPosts((prev) => [created, ...prev]);
        setFeedback({ type: "success", message: `"${created.title}" added (${created.status}).` });
      }
      setDialog(null);
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Could not save blog post",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStatus(post: BlogPost) {
    const nextStatus: BlogPostStatus = post.status === "active" ? "inactive" : "active";
    setBusyId(post.id);
    setFeedback(null);
    try {
      const updated = await blogApiService.update(post.id, { status: nextStatus });
      setPosts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setFeedback({ type: "success", message: `"${updated.title}" marked as ${updated.status}.` });
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Could not update status",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(postId: string) {
    setBusyId(postId);
    setFeedback(null);
    try {
      const removed = await blogApiService.remove(postId);
      setPosts((prev) => prev.filter((item) => item.id !== removed.id));
      if (activeId === postId) setDialog(null);
      setConfirmDeleteId(null);
      setFeedback({ type: "success", message: `"${removed.title}" removed.` });
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Could not delete post",
      });
    } finally {
      setBusyId(null);
    }
  }

  return {
    coverUploadRef,
    posts,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    dialog,
    setDialog,
    setActiveId,
    slugLockedRef,
    editorSessionKey,
    draft,
    setDraft,
    submitting,
    uploadingCover,
    busyId,
    confirmDeleteId,
    setConfirmDeleteId,
    feedback,
    setFeedback,
    activeCount,
    inactiveCount,
    visiblePosts,
    pagination,
    activePost,
    loadLiveBlogs,
    startAdd,
    startEdit,
    handleCoverUpload,
    handleSubmit,
    toggleStatus,
    handleDelete,
  };
}
