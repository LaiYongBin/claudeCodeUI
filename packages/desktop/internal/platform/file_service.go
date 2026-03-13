package platform

import (
	"context"
	"os"
	"path/filepath"
)

// FileService provides file system operations for the frontend
type FileService struct {
	ctx context.Context
}

// NewFileService creates a new file service
func NewFileService() *FileService {
	return &FileService{}
}

// SetContext sets the application context
func (f *FileService) SetContext(ctx context.Context) {
	f.ctx = ctx
}

// ReadFile reads and returns file content as string
func (f *FileService) ReadFile(path string) (string, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}
	return string(data), nil
}

// WriteFile writes content to a file, creating directories as needed
func (f *FileService) WriteFile(path string, content string) error {
	if err := os.MkdirAll(filepath.Dir(path), 0755); err != nil {
		return err
	}
	return os.WriteFile(path, []byte(content), 0644)
}

// FileEntry represents a directory entry
type FileEntry struct {
	Name     string `json:"name"`
	Path     string `json:"path"`
	IsDir    bool   `json:"isDir"`
	Size     int64  `json:"size"`
	Modified int64  `json:"modified"`
}

// ListDir lists directory contents (non-recursive)
func (f *FileService) ListDir(path string) ([]FileEntry, error) {
	entries, err := os.ReadDir(path)
	if err != nil {
		return nil, err
	}

	result := make([]FileEntry, 0, len(entries))
	for _, entry := range entries {
		// Skip hidden files and common ignored dirs
		if len(entry.Name()) > 0 && entry.Name()[0] == '.' {
			continue
		}
		info, err := entry.Info()
		if err != nil {
			continue
		}
		result = append(result, FileEntry{
			Name:     entry.Name(),
			Path:     filepath.Join(path, entry.Name()),
			IsDir:    entry.IsDir(),
			Size:     info.Size(),
			Modified: info.ModTime().Unix(),
		})
	}
	return result, nil
}

// FileExists checks if a file exists
func (f *FileService) FileExists(path string) bool {
	_, err := os.Stat(path)
	return err == nil
}

// DeleteFile deletes a file or empty directory
func (f *FileService) DeleteFile(path string) error {
	return os.Remove(path)
}

// GetUserHomeDir returns the user home directory
func (f *FileService) GetUserHomeDir() string {
	home, _ := os.UserHomeDir()
	return home
}
