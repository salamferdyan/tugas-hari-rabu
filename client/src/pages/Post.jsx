// src/pages/Posts.jsx
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Alert, Badge, InputGroup } from 'react-bootstrap';
import postService from '../services/postService';

const Posts = () => {
    const [posts, setPosts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [currentPost, setCurrentPost] = useState({ 
        id: null, 
        title: '', 
        content: '', 
        category: '',
        author: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');

    const categories = ['Technology', 'Lifestyle', 'Business', 'Education', 'Entertainment'];

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const data = await postService.getAllPosts();
            setPosts(data);
            setError('');
        } catch (err) {
            setError('Gagal memuat data posts');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleShowModal = (mode, post = { id: null, title: '', content: '', category: '', author: '' }) => {
        setModalMode(mode);
        setCurrentPost(post);
        setShowModal(true);
        setError('');
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setCurrentPost({ id: null, title: '', content: '', category: '', author: '' });
        setError('');
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setCurrentPost(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!currentPost.title || !currentPost.content || !currentPost.category || !currentPost.author) {
            setError('Semua field harus diisi!');
            return;
        }

        try {
            setLoading(true);
            if (modalMode === 'add') {
                await postService.createPost(currentPost);
                setSuccess('Post berhasil ditambahkan!');
            } else {
                await postService.updatePost(currentPost.id, currentPost);
                setSuccess('Post berhasil diupdate!');
            }
            
            await fetchPosts();
            handleCloseModal();
            
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Terjadi kesalahan');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus post ini?')) {
            try {
                setLoading(true);
                await postService.deletePost(id);
                setSuccess('Post berhasil dihapus!');
                await fetchPosts();
                setTimeout(() => setSuccess(''), 3000);
            } catch (err) {
                setError('Gagal menghapus post');
            } finally {
                setLoading(false);
            }
        }
    };

    const filteredPosts = posts.filter(post => {
        const matchSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          post.author.toLowerCase().includes(searchTerm.toLowerCase());
        const matchCategory = filterCategory === 'all' || post.category === filterCategory;
        return matchSearch && matchCategory;
    });

    const getCategoryColor = (category) => {
        const colors = {
            'Technology': 'primary',
            'Lifestyle': 'success',
            'Business': 'warning',
            'Education': 'info',
            'Entertainment': 'danger'
        };
        return colors[category] || 'secondary';
    };

    const truncateText = (text, maxLength) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    return (
        <Container className="mt-4">
            <Row className="mb-4">
                <Col>
                    <h2>📝 Manajemen Posts</h2>
                </Col>
            </Row>

            {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
            {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}

            <Row className="mb-4">
                <Col md={4}>
                    <InputGroup>
                        <InputGroup.Text>🔍</InputGroup.Text>
                        <Form.Control
                            placeholder="Cari judul, konten, atau penulis..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </InputGroup>
                </Col>
                <Col md={3}>
                    <Form.Select 
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                    >
                        <option value="all">Semua Kategori</option>
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </Form.Select>
                </Col>
                <Col md={5} className="text-end">
                    <Button 
                        variant="primary" 
                        onClick={() => handleShowModal('add')}
                        disabled={loading}
                    >
                        + Buat Post Baru
                    </Button>
                </Col>
            </Row>

            {loading && posts.length === 0 ? (
                <div className="text-center my-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            ) : filteredPosts.length === 0 ? (
                <Alert variant="info">Tidak ada post yang ditemukan</Alert>
            ) : (
                <Row>
                    {filteredPosts.map(post => (
                        <Col md={6} lg={4} key={post.id} className="mb-4">
                            <Card className="h-100 shadow-sm">
                                <Card.Body>
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <Badge bg={getCategoryColor(post.category)}>
                                            {post.category}
                                        </Badge>
                                        <small className="text-muted">
                                            {new Date(post.createdAt).toLocaleDateString('id-ID')}
                                        </small>
                                    </div>
                                    <Card.Title className="mb-3">{post.title}</Card.Title>
                                    <Card.Text className="text-muted mb-3">
                                        {truncateText(post.content, 120)}
                                    </Card.Text>
                                    <div className="mb-3">
                                        <small className="text-muted">
                                            👤 Oleh: <strong>{post.author}</strong>
                                        </small>
                                    </div>
                                    <div className="d-flex gap-2">
                                        <Button
                                            variant="outline-primary"
                                            size="sm"
                                            onClick={() => handleShowModal('edit', post)}
                                            disabled={loading}
                                        >
                                            ✏️ Edit
                                        </Button>
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => handleDelete(post.id)}
                                            disabled={loading}
                                        >
                                            🗑️ Hapus
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}

            <Row className="mt-4">
                <Col md={4}>
                    <Card className="text-center shadow-sm">
                        <Card.Body>
                            <h5 className="text-muted">Total Posts</h5>
                            <h2 className="text-primary">{posts.length}</h2>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="text-center shadow-sm">
                        <Card.Body>
                            <h5 className="text-muted">Kategori</h5>
                            <h2 className="text-success">{categories.length}</h2>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="text-center shadow-sm">
                        <Card.Body>
                            <h5 className="text-muted">Hasil Filter</h5>
                            <h2 className="text-info">{filteredPosts.length}</h2>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Modal Add/Edit */}
            <Modal show={showModal} onHide={handleCloseModal} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>
                        {modalMode === 'add' ? '📝 Buat Post Baru' : '✏️ Edit Post'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && <Alert variant="danger">{error}</Alert>}
                    <div>
                        <div className="mb-3">
                            <Form.Label>Judul Post</Form.Label>
                            <Form.Control
                                type="text"
                                name="title"
                                placeholder="Masukkan judul post"
                                value={currentPost.title}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div className="mb-3">
                            <Form.Label>Konten</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={5}
                                name="content"
                                placeholder="Tulis konten post..."
                                value={currentPost.content}
                                onChange={handleInputChange}
                            />
                        </div>
                        <Row>
                            <Col md={6}>
                                <div className="mb-3">
                                    <Form.Label>Kategori</Form.Label>
                                    <Form.Select
                                        name="category"
                                        value={currentPost.category}
                                        onChange={handleInputChange}
                                    >
                                        <option value="">Pilih kategori</option>
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </Form.Select>
                                </div>
                            </Col>
                            <Col md={6}>
                                <div className="mb-3">
                                    <Form.Label>Penulis</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="author"
                                        placeholder="Nama penulis"
                                        value={currentPost.author}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </Col>
                        </Row>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseModal} disabled={loading}>
                        Batal
                    </Button>
                    <Button variant="primary" onClick={handleSubmit} disabled={loading}>
                        {loading ? 'Menyimpan...' : modalMode === 'add' ? '📝 Buat Post' : '💾 Simpan'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default Posts;