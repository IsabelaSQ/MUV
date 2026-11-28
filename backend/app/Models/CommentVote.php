<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['post_comment_id', 'user_id', 'value'])]
class CommentVote extends Model {}
