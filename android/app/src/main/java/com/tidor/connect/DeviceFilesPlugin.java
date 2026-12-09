package com.tidor.connect;

import android.Manifest;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "DeviceFiles",
    permissions = {
        @Permission(
            alias = "storage",
            strings = { Manifest.permission.READ_EXTERNAL_STORAGE }
        )
    }
)
public class DeviceFilesPlugin extends Plugin {

    @PluginMethod
    public void scanMedia(PluginCall call) {
        if (Build.VERSION.SDK_INT <= 32 &&
            !getPermissionState("storage").equals("granted")) {
            requestPermissionForAlias("storage", call, "permissionCallback");
            return;
        }

        scan(call);
    }

    @PermissionCallback
    private void permissionCallback(PluginCall call) {
        if (getPermissionState("storage").equals("granted")) {
            scan(call);
        } else {
            call.reject("Storage permission denied");
        }
    }

    private void scan(PluginCall call) {
        JSArray results = new JSArray();

        scanCollection(
            MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
            "Photos", results
        );

        scanCollection(
            MediaStore.Video.Media.EXTERNAL_CONTENT_URI,
            "Videos", results
        );

        scanCollection(
            MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
            "Music", results
        );

        JSObject response = new JSObject();
        response.put("files", results);
        response.put("count", results.length());

        call.resolve(response);
    }

    private void scanCollection(Uri uri, String category, JSArray results) {
        String[] projection = {
            MediaStore.MediaColumns._ID,
            MediaStore.MediaColumns.DISPLAY_NAME,
            MediaStore.MediaColumns.SIZE,
            MediaStore.MediaColumns.MIME_TYPE,
            MediaStore.MediaColumns.DATE_MODIFIED
        };

        try (Cursor cursor = getContext().getContentResolver().query(
            uri, projection, null, null,
            MediaStore.MediaColumns.DATE_MODIFIED + " DESC"
        )) {
            if (cursor == null) return;

            int idCol = cursor.getColumnIndexOrThrow(
                MediaStore.MediaColumns._ID
            );
            int nameCol = cursor.getColumnIndexOrThrow(
                MediaStore.MediaColumns.DISPLAY_NAME
            );
            int sizeCol = cursor.getColumnIndexOrThrow(
                MediaStore.MediaColumns.SIZE
            );
            int mimeCol = cursor.getColumnIndexOrThrow(
                MediaStore.MediaColumns.MIME_TYPE
            );
            int dateCol = cursor.getColumnIndexOrThrow(
                MediaStore.MediaColumns.DATE_MODIFIED
            );

            while (cursor.moveToNext()) {
                long id = cursor.getLong(idCol);

                Uri fileUri = Uri.withAppendedPath(uri, String.valueOf(id));

                JSObject file = new JSObject();
                file.put("name", cursor.getString(nameCol));
                file.put("size", cursor.getLong(sizeCol));
                file.put("mimeType", cursor.getString(mimeCol));
                file.put("dateModified", cursor.getLong(dateCol));
                file.put("category", category);
                file.put("uri", fileUri.toString());

                results.put(file);
            }
        } catch (Exception e) {
            android.util.Log.e("DeviceFiles", "Scan error: " + category, e);
        }
    }
}
